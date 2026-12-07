from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.incident import Incident
from app.models.endpoint import Endpoint
from app.models.user import User
from app.routes.auth import get_current_user
from app.schemas.incident import IncidentResponse


router = APIRouter(
    prefix="/api/incidents",
    tags=["Incident Management"]
)


@router.get("/", response_model=list[IncidentResponse])
def get_incidents(
    status: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = (
        db.query(Incident)
        .join(Endpoint)
        .filter(Endpoint.user_id == current_user.id)
    )

    if status:
        query = query.filter(Incident.status == status)

    return query.order_by(Incident.started_at.desc()).all()


@router.get("/{incident_id}", response_model=IncidentResponse)
def get_incident(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    incident = (
        db.query(Incident)
        .join(Endpoint)
        .filter(
            Incident.id == incident_id,
            Endpoint.user_id == current_user.id
        )
        .first()
    )

    if incident is None:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    return incident


@router.patch("/{incident_id}/resolve", response_model=IncidentResponse)
def resolve_incident(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    incident = (
        db.query(Incident)
        .join(Endpoint)
        .filter(
            Incident.id == incident_id,
            Endpoint.user_id == current_user.id
        )
        .first()
    )

    if incident is None:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    if incident.status == "open":
        incident.status = "resolved"
        incident.resolved_at = datetime.utcnow()
        db.commit()
        db.refresh(incident)

    return incident