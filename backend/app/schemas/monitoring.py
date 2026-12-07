from datetime import datetime

from pydantic import BaseModel, ConfigDict


class CheckResponse(BaseModel):

    id: int

    endpoint_id: int

    status_code: int | None

    response_time_ms: float | None

    is_success: bool

    error_message: str | None

    checked_at: datetime

    model_config = ConfigDict(from_attributes=True)
    