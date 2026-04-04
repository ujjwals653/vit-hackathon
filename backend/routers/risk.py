from fastapi import APIRouter, BackgroundTasks, HTTPException
from pydantic import BaseModel
from typing import Optional
from database import supabase
from datetime import datetime, timedelta
import os, json, re
import httpx

router = APIRouter(prefix="/risk", tags=["Risk"])

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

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


# ── RiskScan AI prediction endpoints ───────────────────────────────────────────

class SensorReadings(BaseModel):
    rainfallMmPerHr: float = 0
    temperatureC: float = 25
    windSpeedKmh: float = 0
    aqi: float = 50
    infrastructureStressPct: float = 0
    populationDensity: str = "medium"

class PredictRequest(BaseModel):
    sensors: SensorReadings
    demo: bool = False


def _parse_json_block(text: str) -> dict:
    """Extract JSON from Gemini's response even if wrapped in fences."""
    text = text.strip()
    m = re.search(r'```(?:json)?\s*([\s\S]+?)\s*```', text)
    if m:
        text = m.group(1).strip()
    start, end = text.find('{'), text.rfind('}')
    if start >= 0 and end > start:
        text = text[start:end+1]
    return json.loads(text)


def _build_demo_result(s: SensorReadings) -> dict:
    """Deterministic fallback when Gemini API key is not set."""
    rain = s.rainfallMmPerHr
    temp = s.temperatureC
    aqi  = s.aqi
    stress = s.infrastructureStressPct
    risk = min(100, round(rain * 0.25 + max(0, temp - 28) * 1.2 + aqi * 0.06 + stress * 0.35))
    if s.populationDensity == 'extreme': risk = min(100, risk + 12)
    if s.populationDensity == 'high':    risk = min(100, risk + 6)
    return {
        "overallRisk": risk,
        "confidence": min(92, 55 + round((100 - risk) * 0.2)),
        "estimatedImpactRadius": round(min(25, 3 + risk / 12), 1),
        "predictions": [
            {"type": "Urban flooding" if rain > 40 else "Heat stress", "probability": min(95, risk + 5), "description": "Drainage may be overwhelmed." if rain > 40 else "Thermal load on dense areas."},
            {"type": "Infrastructure strain", "probability": min(88, risk - 5), "description": "Secondary hazards from congestion."},
            {"type": "Crowd / mobility disruption", "probability": min(70, round(risk * 0.6)), "description": "Evacuation corridors merit monitoring."},
        ],
        "recommendedActions": [
            {"action": "Pre-stage pumps and clear storm drains." if risk >= 70 else "Increase sensor sampling interval.", "urgency": "immediate" if risk >= 70 else "monitor"},
            {"action": "Notify hospitals and cooling centers.", "urgency": "soon" if risk >= 55 else "monitor"},
            {"action": "Continue cross-agency sitrep until indices normalize.", "urgency": "monitor"},
        ],
    }


@router.post("/predict")
async def predict_risk(body: PredictRequest):
    sensors_dict = body.sensors.model_dump()
    is_demo = body.demo

    if not GEMINI_API_KEY or body.demo:
        result = _build_demo_result(body.sensors)
        is_demo = True
    else:
        prompt = f"""You are an urban disaster risk AI. Given these sensor readings for a city zone:
{json.dumps(sensors_dict, indent=2)}
Return ONLY a JSON object with exactly this shape (no extra text):
{{ "overallRisk": 50, "confidence": 80, "estimatedImpactRadius": 2.5,
   "predictions": [{{"type": "string", "probability": 80, "description": "string"}}],
   "recommendedActions": [{{"action": "string", "urgency": "immediate"}}] }}"""

        gemini_url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent?key={GEMINI_API_KEY}"
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                gemini_url,
                headers={"content-type": "application/json"},
                json={
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {"temperature": 0.2, "maxOutputTokens": 8192},
                },
            )
        if not resp.is_success:
            raise HTTPException(status_code=resp.status_code, detail=resp.text)
        data = resp.json()
        text = data.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "")
        try:
            result = _parse_json_block(text)
        except Exception:
            raise HTTPException(status_code=502, detail=f"Gemini returned unparseable output: {text[:300]}")

    # Save to Supabase (fire-and-forget via try/except)
    try:
        supabase.table("risk_predictions").insert({
            "inputs": sensors_dict,
            "result": result,
            "is_demo": is_demo,
        }).execute()
    except Exception:
        pass  # Don't fail the response if DB write fails

    return {"result": result, "is_demo": is_demo}


@router.get("/predictions")
def get_predictions(limit: int = 20):
    try:
        return supabase.table("risk_predictions")\
            .select("*").order("created_at", desc=True).limit(limit).execute().data
    except Exception as e:
        print(f"Warning: could not fetch risk_predictions (did you run the SQL migration?): {e}")
        return []
