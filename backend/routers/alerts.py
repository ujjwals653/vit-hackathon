from fastapi import APIRouter
from database import supabase
from models import AlertRead, AlertUpdate

router = APIRouter(prefix="/alerts", tags=["Alerts"])

@router.get("/")
def get_active_alerts():
    return supabase.table("alerts").select("*, zones(name)")\
        .eq("is_active", True).order("created_at", desc=True).execute().data

@router.get("/{alert_id}")
def get_alert(alert_id: str):
    return supabase.table("alerts").select("*").eq("id", alert_id).single().execute().data

@router.post("/read", status_code=201)
def mark_alert_read(body: AlertRead):
    return supabase.table("alert_reads").insert(body.model_dump()).execute().data

@router.get("/unread/{user_id}")
def get_unread_count(user_id: str):
    read_ids = [r["alert_id"] for r in 
        supabase.table("alert_reads").select("alert_id").eq("user_id", user_id).execute().data]
    all_active = supabase.table("alerts").select("id").eq("is_active", True).execute().data
    unread = [a for a in all_active if a["id"] not in read_ids]
    return {"unread_count": len(unread)}

@router.patch("/{alert_id}")
def update_alert(alert_id: str, body: AlertUpdate):
    return supabase.table("alerts").update({"is_active": body.is_active}).eq("id", alert_id).execute().data
