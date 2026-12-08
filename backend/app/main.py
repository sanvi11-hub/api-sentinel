import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base
from app import models

from app.routes.auth import router as auth_router
from app.routes.endpoints import router as endpoints_router
from app.routes.monitoring import router as monitoring_router
from app.routes.incidents import router as incidents_router
from app.routes.analytics import router as analytics_router

from app.services.scheduler import (
    start_scheduler,
    stop_scheduler
)


Base.metadata.create_all(bind=engine)


@asynccontextmanager
async def lifespan(app: FastAPI):
    enable_scheduler = os.getenv("ENABLE_SCHEDULER", "true").lower() == "true"

    if enable_scheduler:
        start_scheduler()

    yield

    if enable_scheduler:
        stop_scheduler()


app = FastAPI(
    title="API Sentinel",
    description="API Monitoring and Incident Management Platform",
    version="1.0.0",
    lifespan=lifespan
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://api-sentinel-iota.vercel.app/",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register routers exactly once
app.include_router(auth_router)
app.include_router(endpoints_router)
app.include_router(monitoring_router)
app.include_router(incidents_router)
app.include_router(analytics_router)


@app.get("/")
def root():
    return {
        "message": "Welcome to API Sentinel",
        "docs": "/docs"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "API Sentinel",
        "database": "connected"
    }