from datetime import datetime

from sqlalchemy import String, Boolean, DateTime, ForeignKey
from sqlalchemy import Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Endpoint(Base):

    __tablename__ = "endpoints"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    url: Mapped[str] = mapped_column(
        String(2048),
        nullable=False
    )

    interval_seconds: Mapped[int] = mapped_column(
        Integer,
        default=300
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )

    user: Mapped["User"] = relationship(
        back_populates="endpoints"
    )

    checks: Mapped[list["Check"]] = relationship(
        back_populates="endpoint",
        cascade="all, delete-orphan"
    )

    incidents: Mapped[list["Incident"]] = relationship(
        back_populates="endpoint",
        cascade="all, delete-orphan"
    )