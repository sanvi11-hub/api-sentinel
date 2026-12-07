from datetime import datetime
from pydantic import BaseModel


class AnalyticsOverview(BaseModel):
    total_endpoints: int
    active_endpoints: int
    inactive_endpoints: int

    total_checks: int
    successful_checks: int
    failed_checks: int

    uptime_percentage: float
    average_response_time_ms: float

    total_incidents: int
    open_incidents: int
    resolved_incidents: int


class EndpointAnalytics(BaseModel):
    endpoint_id: int
    name: str
    url: str

    total_checks: int
    successful_checks: int
    failed_checks: int

    uptime_percentage: float
    average_response_time_ms: float

    latest_status: str
    latest_checked_at: datetime | None


class MonitoringHistory(BaseModel):
    id: int
    endpoint_id: int
    status_code: int | None
    response_time_ms: float | None
    is_success: bool
    error_message: str | None
    checked_at: datetime

    class EndpointHealth(BaseModel):
        endpoint_id: int
        name: str
        url: str

        status: str
        latest_status_code: int | None
        latest_response_time_ms: float | None
        last_checked_at: datetime | None

        consecutive_failures: int

class EndpointHealth(BaseModel):
    endpoint_id: int
    name: str
    url: str

    status: str
    latest_status_code: int | None
    latest_response_time_ms: float | None
    last_checked_at: datetime | None

    consecutive_failures: int