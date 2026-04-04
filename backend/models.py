from pydantic import BaseModel
from typing import Optional
from enum import Enum

class IncidentType(str, Enum):
    flood = "flood"
    fire = "fire"
    heatwave = "heatwave"
    power_outage = "power_outage"
    building_collapse = "building_collapse"
    air_quality = "air_quality"

class IncidentStatus(str, Enum):
    pending = "pending"
    verified = "verified"
    resolved = "resolved"
    dismissed = "dismissed"

class RiskLevel(str, Enum):
    low = "low"
    moderate = "moderate"
    high = "high"
    critical = "critical"

class IncidentCreate(BaseModel):
    type: IncidentType
    description: str
    latitude: float
    longitude: float
    photo_url: Optional[str] = None
    offline_synced: bool = False

class IncidentUpdate(BaseModel):
    status: IncidentStatus

class AlertRead(BaseModel):
    alert_id: str
    user_id: str

class AlertUpdate(BaseModel):
    is_active: bool
