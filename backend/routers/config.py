from fastapi import APIRouter

router = APIRouter(prefix="/config", tags=["Configuration"])

# Mumbai zones with approximate coordinates for demo
MUMBAI_ZONES = [
    { "id": "zone-1", "name": "South Mumbai", "lat": 18.9220, "lng": 72.8347, "risk": "high", "incidents": 4 },
    { "id": "zone-2", "name": "Dharavi", "lat": 19.0400, "lng": 72.8550, "risk": "critical", "incidents": 7 },
    { "id": "zone-3", "name": "Bandra", "lat": 19.0596, "lng": 72.8295, "risk": "moderate", "incidents": 2 },
    { "id": "zone-4", "name": "Andheri", "lat": 19.1136, "lng": 72.8697, "risk": "low", "incidents": 1 },
    { "id": "zone-5", "name": "Borivali", "lat": 19.2307, "lng": 72.8567, "risk": "moderate", "incidents": 3 },
]

RISK_COLORS = {
    "low": "#22c55e",
    "moderate": "#f59e0b",
    "high": "#ef4444",
    "critical": "#7c3aed",
}

INCIDENT_TYPES = [
    { "id": "flood", "label": "Flood", "emoji": "🌊" },
    { "id": "fire", "label": "Fire", "emoji": "🔥" },
    { "id": "heatwave", "label": "Heatwave", "emoji": "☀️" },
    { "id": "infrastructure", "label": "Infrastructure", "emoji": "🏗️" },
    { "id": "chemical_aqi", "label": "Chemical / AQI", "emoji": "⚗️" },
    { "id": "other", "label": "Other", "emoji": "🆘" },
]

SEVERITY_LEVELS = ["low", "moderate", "high", "critical"]

SEVERITY_LABELS = {
    "low": "Low",
    "moderate": "Moderate",
    "high": "High",
    "critical": "Critical",
}

INCIDENT_ICONS = {
    "flood": "🌊",
    "fire": "🔥",
    "heatwave": "🌡️",
    "power_outage": "⚡",
    "building_collapse": "🏚️",
    "air_quality": "💨",
    "infrastructure": "🏗️",
    "chemical_aqi": "⚗️",
    "other": "⚠️",
}

@router.get("/zones")
def get_zones():
    """Get all zones configuration"""
    return MUMBAI_ZONES

@router.get("/risk-colors")
def get_risk_colors():
    """Get risk level color mappings"""
    return RISK_COLORS

@router.get("/incident-types")
def get_incident_types():
    """Get available incident types"""
    return INCIDENT_TYPES

@router.get("/severity-levels")
def get_severity_levels():
    """Get severity levels configuration"""
    return {
        "levels": SEVERITY_LEVELS,
        "labels": SEVERITY_LABELS
    }

@router.get("/incident-icons")
def get_incident_icons():
    """Get incident type icon mappings"""
    return INCIDENT_ICONS