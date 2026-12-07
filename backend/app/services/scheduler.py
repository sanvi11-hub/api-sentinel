import logging

from datetime import datetime

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from sqlalchemy.orm import Session

from app.database import SessionLocal

from app.models.endpoint import Endpoint
from app.models.check import Check

from app.services.monitor import perform_http_check
from app.services.incident_manager import process_incident


logger = logging.getLogger("api_sentinel.scheduler")

scheduler = AsyncIOScheduler()


async def run_endpoint_check(endpoint_id: int):
    """
    Automatically monitor one registered endpoint.
    """

    db: Session = SessionLocal()

    try:

        endpoint = db.query(Endpoint).filter(
            Endpoint.id == endpoint_id
        ).first()

        if endpoint is None or not endpoint.is_active:
            return

        result = await perform_http_check(endpoint)

        check = Check(
            endpoint_id=endpoint.id,
            status_code=result["status_code"],
            response_time_ms=result["response_time_ms"],
            is_success=result["is_success"],
            error_message=result["error_message"],
            checked_at=datetime.utcnow()
        )

        db.add(check)

        process_incident(
            db,
            endpoint,
            check
        )

        db.commit()

        status = "UP" if check.is_success else "DOWN"

        logger.info(
            "%s | %s | %s ms",
            endpoint.name,
            status,
            check.response_time_ms
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Monitoring failed for endpoint %s",
            endpoint_id
        )

    finally:

        db.close()


def sync_endpoint_jobs():
    """
    Synchronize scheduler jobs with active database endpoints.
    """

    db = SessionLocal()

    try:

        endpoints = db.query(Endpoint).filter(
            Endpoint.is_active == True
        ).all()

        active_ids = {
            endpoint.id for endpoint in endpoints
        }

        # Remove jobs for deleted or inactive endpoints

        for job in scheduler.get_jobs():
            if job.id.startswith("endpoint_"):
                suffix = job.id.removeprefix("endpoint_")

                if suffix.isdigit():
                    endpoint_id = int(suffix)

                    if endpoint_id not in active_ids:
                        scheduler.remove_job(job.id)
                        logger.info("Removed monitoring job: %s", job.id)
        # Add jobs for active endpoints

        for endpoint in endpoints:

            job_id = f"endpoint_{endpoint.id}"

            existing_job = scheduler.get_job(job_id)

            if existing_job:

                current_interval = (
                    existing_job.trigger.interval.total_seconds()
                )

                if current_interval == endpoint.interval_seconds:
                    continue

                scheduler.remove_job(job_id)

            scheduler.add_job(
                run_endpoint_check,
                trigger="interval",
                seconds=endpoint.interval_seconds,
                args=[endpoint.id],
                id=job_id,
                replace_existing=True,
                max_instances=1,
                coalesce=True,
                next_run_time=datetime.now()
            )

            logger.info(
                "Scheduled %s every %s seconds",
                endpoint.name,
                endpoint.interval_seconds
            )

    finally:

        db.close()


def start_scheduler():

    if scheduler.running:
        return

    scheduler.start()

    sync_endpoint_jobs()

    scheduler.add_job(
        sync_endpoint_jobs,
        trigger="interval",
        seconds=15,
        id="sync_endpoints",
        replace_existing=True,
        max_instances=1
    )

    logger.info("API Sentinel scheduler started")


def stop_scheduler():

    if scheduler.running:

        scheduler.shutdown(wait=False)

        logger.info("API Sentinel scheduler stopped")