from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import incidents, zones, alerts, risk, config

app = FastAPI(title="Disaster Resilience API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
)

app.include_router(incidents.router)
app.include_router(zones.router)
app.include_router(alerts.router)
app.include_router(risk.router)

@app.get("/")
def health_check():
    return {"status": "ok", "service": "ResQNet Disaster API"}
app.include_router(config.router)
