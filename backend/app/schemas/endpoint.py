from pydantic import BaseModel, Field, ConfigDict
from pydantic import field_validator
from typing import Optional

from app.utils.validators import validate_endpoint_url


class EndpointCreate(BaseModel):

    name: str = Field(
        min_length=2,
        max_length=100
    )

    url: str = Field(
        max_length=2048
    )

    interval_seconds: int = Field(
        default=300,
        ge=60,
        le=3600
    )

    @field_validator("url")
    @classmethod
    def check_url(cls, value):
        return validate_endpoint_url(value)


class EndpointUpdate(BaseModel):

    name: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    url: Optional[str] = Field(
        default=None,
        max_length=2048
    )

    interval_seconds: Optional[int] = Field(
        default=None,
        ge=60,
        le=3600
    )

    is_active: Optional[bool] = None

    model_config = ConfigDict(extra="forbid")

    @field_validator("url")
    @classmethod
    def check_url(cls, value):
        if value is not None:
            return validate_endpoint_url(value)
        return value


class EndpointResponse(BaseModel):

    id: int
    name: str
    url: str
    interval_seconds: int
    is_active: bool
    user_id: int

    model_config = ConfigDict(from_attributes=True)