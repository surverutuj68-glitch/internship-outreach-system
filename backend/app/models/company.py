from datetime import datetime

from sqlalchemy import DateTime, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Company(Base):
    """SQLAlchemy model representing a target company for internship outreach."""

    __tablename__ = "companies"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True, autoincrement=True)
    company_name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    website: Mapped[str | None] = mapped_column(String(500), nullable=True)
    location: Mapped[str | None] = mapped_column(String(150), nullable=True, index=True)
    area: Mapped[str | None] = mapped_column(String(150), nullable=True)
    company_type: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    technologies: Mapped[str | None] = mapped_column(Text, nullable=True)
    careers_page: Mapped[str | None] = mapped_column(String(500), nullable=True)
    contact_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    linkedin_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    internship_status: Mapped[str] = mapped_column(
        String(50), nullable=False, default="Unknown", server_default="Unknown"
    )
    paid_internship_status: Mapped[str] = mapped_column(
        String(50), nullable=False, default="Unknown", server_default="Unknown"
    )
    relevant_roles: Mapped[str | None] = mapped_column(Text, nullable=True)
    source: Mapped[str | None] = mapped_column(String(255), nullable=True)
    last_verified: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    outreach_status: Mapped[str] = mapped_column(
        String(50), nullable=False, default="Not Contacted", server_default="Not Contacted"
    )
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )
