from fastapi import APIRouter, BackgroundTasks
from database import supabase
from datetime import datetime, timedelta

router = APIRouter(prefix="/risk", tags=["Risk"])

WEIGHTS = {
    "flood": 3.0,
    "building_collapse": 3.0,
    "fire": 2.5,
    "air_quality": 1.5,
    "power_outage": 1.0,
    "heatwave": 1.5,
}

def score_to_level(score: float) -> str:
    if score >= 8: return "critical"
    if score >= 5: return "high"
    if score >= 2: return "moderate"
    return "low"

def run_risk_computation():
    zones = supabase.table("zones").select("id").execute().data
    cutoff = (datetime.utcnow() - timedelta(minutes=30)).isoformat()

    for zone in zones:
        incidents = supabase.table("incidents").select("type")\
            .eq("zone_id", zone["id"]).gte("created_at", cutoff).execute().data

        score = sum(WEIGHTS.get(i["type"], 1.0) for i in incidents)
        level = score_to_level(score)

        snapshot = supabase.table("risk_snapshots").insert({
            "zone_id": zone["id"],
            "level": level,
            "score": round(score, 2),
            "incident_count": len(incidents),
            "trigger_reason": f"{len(incidents)} reports in last 30 min",
            "computed_at": datetime.utcnow().isoformat()
        }).execute().data[0]

        if level in ("high", "critical"):
            supabase.table("alerts").insert({
                "zone_id": zone["id"],
                "risk_snapshot_id": snapshot["id"],
                "title": f"{level.upper()} risk detected",
                "message": f"{len(incidents)} incident reports in the last 30 minutes.",
                "severity": level,
                "is_active": True,
                "expires_at": (datetime.utcnow() + timedelta(hours=1)).isoformat()
            }).execute()

@router.post("/compute")
def compute_risk(background_tasks: BackgroundTasks):
    background_tasks.add_task(run_risk_computation)
    return {"message": "Risk computation started"}

@router.get("/history/{zone_id}")
def get_risk_history(zone_id: str, limit: int = 10):
    return supabase.table("risk_snapshots").select("*")\
        .eq("zone_id", zone_id).order("computed_at", desc=True).limit(limit).execute().data
