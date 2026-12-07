from datetime import datetime

from sqlalchemy.orm import Session

from app.models.endpoint import Endpoint
from app.models.incident import Incident
from app.models.check import Check


def process_incident(
    db: Session,
    endpoint: Endpoint,
    check: Check
):
    """
    Create incidents on failure and resolve
    existing incidents when an API recovers.
    """

    open_incident = db.query(Incident).filter(
        Incident.endpoint_id == endpoint.id,
        Incident.status == "open"
    ).first()

    # API FAILURE
    if not check.is_success:

        if open_incident is None:

            incident = Incident(
                endpoint_id=endpoint.id,
                title=f"API Down: {endpoint.name}",
                failure_reason=check.error_message,
                status="open"
            )

            db.add(incident)

        else:

            open_incident.failure_reason = (
                check.error_message
            )

    # API RECOVERY
    else:

        if open_incident is not None:

            open_incident.status = "resolved"

            open_incident.resolved_at = datetime.utcnow()


        from datetime import datetime

from sqlalchemy.orm import Session

from app.models.endpoint import Endpoint
from app.models.incident import Incident
from app.models.check import Check


def process_incident(
    db: Session,
    endpoint: Endpoint,
    check: Check
):
    """
    Create incidents on failure and resolve
    existing incidents when an API recovers.
    """

    open_incident = db.query(Incident).filter(
        Incident.endpoint_id == endpoint.id,
        Incident.status == "open"
    ).first()

    # API FAILURE
    if not check.is_success:

        if open_incident is None:

            incident = Incident(
                endpoint_id=endpoint.id,
                title=f"API Down: {endpoint.name}",
                failure_reason=check.error_message,
                status="open"
            )

            db.add(incident)

        else:

            open_incident.failure_reason = (
                check.error_message
            )

    # API RECOVERY
    else:

        if open_incident is not None:

            open_incident.status = "resolved"

            open_incident.resolved_at = datetime.utcnow()

from datetime import datetime
from sqlalchemy.orm import Session

from app.models.endpoint import Endpoint
from app.models.incident import Incident
from app.models.check import Check


def process_incident(
    db: Session,
    endpoint: Endpoint,
    check: Check
):
    """
    Create incidents on failure and resolve
    existing incidents when an API recovers.
    """

    open_incident = db.query(Incident).filter(
        Incident.endpoint_id == endpoint.id,
        Incident.status == "open"
    ).first()

    # API FAILURE
    if not check.is_success:

        if open_incident is None:

            incident = Incident(
                endpoint_id=endpoint.id,
                title=f"API Down: {endpoint.name}",
                failure_reason=check.error_message,
                status="open"
            )

            db.add(incident)

        else:

            open_incident.failure_reason = (
                check.error_message
            )

    # API RECOVERY
    else:

        if open_incident is not None:

            open_incident.status = "resolved"

            open_incident.resolved_at = datetime.utcnow()
            from datetime import datetime

from sqlalchemy.orm import Session

from app.models.endpoint import Endpoint
from app.models.incident import Incident
from app.models.check import Check


def process_incident(
    db: Session,
    endpoint: Endpoint,
    check: Check
):
    """
    Create incidents on failure and resolve
    existing incidents when an API recovers.
    """

    open_incident = db.query(Incident).filter(
        Incident.endpoint_id == endpoint.id,
        Incident.status == "open"
    ).first()

    # API FAILURE
    if not check.is_success:

        if open_incident is None:

            incident = Incident(
                endpoint_id=endpoint.id,
                title=f"API Down: {endpoint.name}",
                failure_reason=check.error_message,
                status="open"
            )

            db.add(incident)

        else:

            open_incident.failure_reason = (
                check.error_message
            )

    # API RECOVERY
    else:

        if open_incident is not None:

            open_incident.status = "resolved"

            open_incident.resolved_at = datetime.utcnow()
