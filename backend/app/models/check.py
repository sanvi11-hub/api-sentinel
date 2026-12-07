from datetime import datetime

from sqlalchemy import (
    DateTime,
    Float,
    ForeignKey,
    Integer,
    Boolean,
    String
)

from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Check(Base):

    __tablename__ = "checks"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    endpoint_id: Mapped[int] = mapped_column(
        ForeignKey("endpoints.id"),
        nullable=False
    )

    status_code: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )

    response_time_ms: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    is_success: Mapped[bool] = mapped_column(
        Boolean,
        default=False
    )

    error_message: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True
    )

    checked_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )

    endpoint: Mapped["Endpoint"] = relationship(
        back_populates="checks"
    )