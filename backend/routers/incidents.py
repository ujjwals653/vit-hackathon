from fastapi import APIRouter, HTTPException
from database import supabase
from models import IncidentCreate, IncidentUpdate

router = APIRouter(prefix="/incidents", tags=["Incidents"])

@router.get("/")
def get_incidents(zone_id: str = None, limit: int = 50):
    query = supabase.table("incidents").select("*").order("created_at", desc=True).limit(limit)
    if zone_id:
        query = query.eq("zone_id", zone_id)
    return query.execute().data

@router.get("/{incident_id}")
def get_incident(incident_id: str):
    result = supabase.table("incidents").select("*").eq("id", incident_id).single().execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Incident not found")
    return result.data

@router.post("/", status_code=201)
def create_incident(incident: IncidentCreate, user_id: str = None):
    payload = incident.model_dump()
    # PostGIS point — zone_id auto-assigned by DB trigger
    if payload.get('latitude') is not None and payload.get('longitude') is not None:
        payload["location"] = f"POINT({incident.longitude} {incident.latitude})"
    payload.pop("latitude", None)
    payload.pop("longitude", None)
    if user_id:
        payload["user_id"] = user_id
    return supabase.table("incidents").insert(payload).execute().data

@router.patch("/{incident_id}")
def update_incident_status(incident_id: str, body: IncidentUpdate):
    return supabase.table("incidents").update({"status": body.status}).eq("id", incident_id).execute().data

@router.post("/sync-offline")
def sync_offline_queue(reports: list[IncidentCreate], user_id: str):
    payloads = []
    for r in reports:
        p = r.model_dump()
        p["location"] = f"POINT({r.longitude} {r.latitude})"
        p["user_id"] = user_id
        p["offline_synced"] = True
        p.pop("latitude")
        p.pop("longitude")
        payloads.append(p)
    return supabase.table("incidents").insert(payloads).execute().data
