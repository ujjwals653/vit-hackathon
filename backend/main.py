from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import incidents, zones, alerts, risk

app = FastAPI(title="Disaster Resilience API")

app.add_middleware(CORSMiddleware, allow_origins=["*"], 
                   allow_methods=["*"], allow_headers=["*"])

app.include_router(incidents.router)
app.include_router(zones.router)
app.include_router(alerts.router)
app.include_router(risk.router)
