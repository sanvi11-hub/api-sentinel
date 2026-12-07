from datetime import datetime
from pydantic import BaseModel, ConfigDict


class IncidentResponse(BaseModel):
    id: int
    endpoint_id: int
    title: str
    failure_reason: str | None
    status: str
    started_at: datetime
    resolved_at: datetime | None

    model_config = ConfigDict(from_attributes=True)