from datetime import datetime

from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.database import get_db

from app.models.endpoint import Endpoint
from app.models.check import Check
from app.models.user import User

from app.routes.auth import get_current_user

from app.services.monitor import perform_http_check

from app.services.incident_manager import process_incident

from app.schemas.monitoring import CheckResponse


router = APIRouter(
    prefix="/api/endpoints",
    tags=["API Monitoring"]
)


@router.post(
    "/{endpoint_id}/check",
    response_model=CheckResponse
)
async def trigger_manual_check(
    endpoint_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Find endpoint belonging to current user

    endpoint = db.query(Endpoint).filter(
        Endpoint.id == endpoint_id,
        Endpoint.user_id == current_user.id
    ).first()

    if endpoint is None:

        raise HTTPException(
            status_code=404,
            detail="Endpoint not found"
        )

    if not endpoint.is_active:

        raise HTTPException(
            status_code=400,
            detail="Endpoint monitoring is disabled"
        )

    # Perform actual HTTP monitoring

    result = await perform_http_check(endpoint)

    # Save monitoring result

    new_check = Check(
        endpoint_id=endpoint.id,
        status_code=result["status_code"],
        response_time_ms=result["response_time_ms"],
        is_success=result["is_success"],
        error_message=result["error_message"],
        checked_at=datetime.utcnow()
    )

    db.add(new_check)

    # Create or resolve incidents

    process_incident(
        db,
        endpoint,
        new_check
    )

    db.commit()

    db.refresh(new_check)

    return new_check
