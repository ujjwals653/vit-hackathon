from fastapi import APIRouter
from database import supabase

router = APIRouter(prefix="/zones", tags=["Zones"])

@router.get("/")
def get_zones():
    return supabase.table("zones").select("*").execute().data

@router.get("/{zone_id}/incidents")
def get_zone_incidents(zone_id: str, limit: int = 20):
    return supabase.table("incidents").select("*")\
        .eq("zone_id", zone_id).order("created_at", desc=True).limit(limit).execute().data

@router.get("/{zone_id}/risk")
def get_zone_risk(zone_id: str):
    return supabase.table("risk_snapshots").select("*")\
        .eq("zone_id", zone_id).order("computed_at", desc=True).limit(1).execute().data
