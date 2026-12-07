from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.endpoint import Endpoint
from app.models.check import Check
from app.models.incident import Incident
from app.models.user import User
from app.routes.auth import get_current_user
from datetime import datetime, timezone

from app.schemas.analytics import (
    AnalyticsOverview,
    EndpointAnalytics,
    MonitoringHistory,
    EndpointHealth
)

router = APIRouter(
    prefix="/api/analytics",
    tags=["Analytics"]
)


@router.get("/overview", response_model=AnalyticsOverview)
def get_analytics_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    endpoints = db.query(Endpoint).filter(
        Endpoint.user_id == current_user.id
    ).all()

    endpoint_ids = [endpoint.id for endpoint in endpoints]

    checks = []
    incidents = []

    if endpoint_ids:
        checks = db.query(Check).filter(
            Check.endpoint_id.in_(endpoint_ids)
        ).all()

        incidents = db.query(Incident).filter(
            Incident.endpoint_id.in_(endpoint_ids)
        ).all()

    total_checks = len(checks)
    successful_checks = sum(1 for check in checks if check.is_success)
    failed_checks = total_checks - successful_checks

    uptime = (
        (successful_checks / total_checks) * 100
        if total_checks else 0.0
    )

    response_times = [
        check.response_time_ms
        for check in checks
        if check.response_time_ms is not None
    ]

    average_response_time = (
        sum(response_times) / len(response_times)
        if response_times else 0.0
    )

    return AnalyticsOverview(
        total_endpoints=len(endpoints),
        active_endpoints=sum(1 for e in endpoints if e.is_active),
        inactive_endpoints=sum(1 for e in endpoints if not e.is_active),
        total_checks=total_checks,
        successful_checks=successful_checks,
        failed_checks=failed_checks,
        uptime_percentage=round(uptime, 2),
        average_response_time_ms=round(average_response_time, 2),
        total_incidents=len(incidents),
        open_incidents=sum(1 for i in incidents if i.status == "open"),
        resolved_incidents=sum(1 for i in incidents if i.status == "resolved")
    )


@router.get("/endpoints", response_model=list[EndpointAnalytics])
def get_endpoint_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    endpoints = db.query(Endpoint).filter(
        Endpoint.user_id == current_user.id
    ).all()

    results = []

    for endpoint in endpoints:
        checks = db.query(Check).filter(
            Check.endpoint_id == endpoint.id
        ).order_by(Check.checked_at.desc()).all()

        total = len(checks)
        successful = sum(1 for check in checks if check.is_success)
        failed = total - successful

        uptime = (successful / total) * 100 if total else 0.0

        response_times = [
            check.response_time_ms
            for check in checks
            if check.response_time_ms is not None
        ]

        average_response_time = (
            sum(response_times) / len(response_times)
            if response_times else 0.0
        )

        latest_status = (
            "UP" if checks[0].is_success else "DOWN"
        ) if checks else "NO DATA"

        results.append(
            EndpointAnalytics(
                endpoint_id=endpoint.id,
                name=endpoint.name,
                url=endpoint.url,
                total_checks=total,
                successful_checks=successful,
                failed_checks=failed,
                uptime_percentage=round(uptime, 2),
                average_response_time_ms=round(average_response_time, 2),
                latest_status=latest_status,
                latest_checked_at=checks[0].checked_at if checks else None
            )
        )

    return results


@router.get(
    "/history/{endpoint_id}",
    response_model=list[MonitoringHistory]
)
def get_monitoring_history(
    endpoint_id: int,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    limit: int = Query(default=50, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    endpoint = db.query(Endpoint).filter(
        Endpoint.id == endpoint_id,
        Endpoint.user_id == current_user.id
    ).first()

    if endpoint is None:
        raise HTTPException(
            status_code=404,
            detail="Endpoint not found"
        )

    # Convert timezone-aware dates to UTC without timezone info.
    if start_date and start_date.tzinfo:
        start_date = start_date.astimezone(timezone.utc).replace(
            tzinfo=None
        )

    if end_date and end_date.tzinfo:
        end_date = end_date.astimezone(timezone.utc).replace(
            tzinfo=None
        )

    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be later than end date"
        )

    query = db.query(Check).filter(
        Check.endpoint_id == endpoint_id
    )

    if start_date:
        query = query.filter(Check.checked_at >= start_date)

    if end_date:
        query = query.filter(Check.checked_at <= end_date)

    checks = query.order_by(
        Check.checked_at.desc()
    ).offset(offset).limit(limit).all()

    return checks

@router.get(
    "/health/{endpoint_id}",
    response_model=EndpointHealth
)
def get_endpoint_health(
    endpoint_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    endpoint = db.query(Endpoint).filter(
        Endpoint.id == endpoint_id,
        Endpoint.user_id == current_user.id
    ).first()

    if endpoint is None:
        raise HTTPException(
            status_code=404,
            detail="Endpoint not found"
        )

    checks = db.query(Check).filter(
        Check.endpoint_id == endpoint_id
    ).order_by(
        Check.checked_at.desc(),
        Check.id.desc()
    ).limit(500).all()

    latest_check = checks[0] if checks else None

    if latest_check is None:
        status = "UNKNOWN"
        consecutive_failures = 0

    elif latest_check.is_success:
        status = "UP"
        consecutive_failures = 0

    else:
        status = "DOWN"
        consecutive_failures = 0

        for check in checks:
            if check.is_success:
                break
            consecutive_failures += 1

    return EndpointHealth(
        endpoint_id=endpoint.id,
        name=endpoint.name,
        url=endpoint.url,
        status=status,
        latest_status_code=(
            latest_check.status_code if latest_check else None
        ),
        latest_response_time_ms=(
            latest_check.response_time_ms if latest_check else None
        ),
        last_checked_at=(
            latest_check.checked_at if latest_check else None
        ),
        consecutive_failures=consecutive_failures
    )