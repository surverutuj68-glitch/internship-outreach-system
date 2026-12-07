from datetime import datetime
from typing import Literal
from urllib.parse import urlparse

from email_validator import EmailNotValidError, validate_email
from pydantic import BaseModel, ConfigDict, Field, field_validator

INTERNSHIP_STATUSES = ("Unknown", "Open", "Closed", "Seasonal", "Not Offered")
PAID_INTERNSHIP_STATUSES = ("Unknown", "Paid", "Unpaid", "Stipend Available")
OUTREACH_STATUSES = (
    "Not Contacted",
    "Drafted",
    "Contacted",
    "Follow-up Scheduled",
    "Replied",
    "Interviewing",
    "Rejected",
    "Closed",
)

InternshipStatus = Literal["Unknown", "Open", "Closed", "Seasonal", "Not Offered"]
PaidInternshipStatus = Literal["Unknown", "Paid", "Unpaid", "Stipend Available"]
OutreachStatus = Literal[
    "Not Contacted",
    "Drafted",
    "Contacted",
    "Follow-up Scheduled",
    "Replied",
    "Interviewing",
    "Rejected",
    "Closed",
]


def _clean_optional_str(value: str | None) -> str | None:
    if value is None:
        return None
    cleaned = value.strip()
    return cleaned if cleaned else None


def _normalize_and_validate_url(value: str | None, field_label: str) -> str | None:
    cleaned = _clean_optional_str(value)
    if cleaned is None:
        return None
    if any(ch.isspace() for ch in cleaned):
        raise ValueError(f"{field_label} must not contain spaces.")
    candidate = cleaned if "://" in cleaned else f"https://{cleaned}"
    parsed = urlparse(candidate)
    if parsed.scheme not in ("http", "https"):
        raise ValueError(f"{field_label} must use http or https.")
    host = parsed.hostname or ""
    if not host or ("." not in host and host != "localhost"):
        raise ValueError(f"{field_label} must be a valid URL.")
    return candidate


def _normalize_technologies(value: str | None) -> str | None:
    cleaned = _clean_optional_str(value)
    if cleaned is None:
        return None
    seen: set[str] = set()
    items: list[str] = []
    for raw_item in cleaned.split(","):
        tech = " ".join(raw_item.strip().split())
        if not tech:
            continue
        key = tech.lower()
        if key not in seen:
            seen.add(key)
            items.append(tech)
    return ", ".join(items) if items else None


def _match_status(value: str | None, allowed: tuple[str, ...], default: str, field_label: str) -> str:
    cleaned = _clean_optional_str(value)
    if cleaned is None:
        return default
    lookup = {item.lower(): item for item in allowed}
    matched = lookup.get(cleaned.lower())
    if not matched:
        options = ", ".join(allowed)
        raise ValueError(f"{field_label} must be one of: {options}.")
    return matched


class CompanyBase(BaseModel):
    company_name: str = Field(..., min_length=1, max_length=255)
    website: str | None = Field(default=None, max_length=500)
    location: str | None = Field(default=None, max_length=150)
    area: str | None = Field(default=None, max_length=150)
    company_type: str | None = Field(default=None, max_length=100)
    technologies: str | None = Field(default=None, max_length=1000)
    careers_page: str | None = Field(default=None, max_length=500)
    contact_email: str | None = Field(default=None, max_length=255)
    linkedin_url: str | None = Field(default=None, max_length=500)
    internship_status: InternshipStatus = Field(default="Unknown")
    paid_internship_status: PaidInternshipStatus = Field(default="Unknown")
    relevant_roles: str | None = Field(default=None, max_length=1000)
    source: str | None = Field(default=None, max_length=255)
    last_verified: datetime | None = Field(default=None)
    outreach_status: OutreachStatus = Field(default="Not Contacted")
    notes: str | None = Field(default=None, max_length=5000)

    @field_validator("company_name")
    @classmethod
    def validate_company_name(cls, value: str) -> str:
        cleaned = " ".join(value.strip().split())
        if not cleaned:
            raise ValueError("company_name is required and cannot be blank.")
        return cleaned

    @field_validator("location", "area", "company_type", "relevant_roles", "source", "notes", mode="before")
    @classmethod
    def clean_text_fields(cls, value: str | None) -> str | None:
        return _clean_optional_str(value)

    @field_validator("technologies", mode="before")
    @classmethod
    def clean_technologies(cls, value: str | None) -> str | None:
        return _normalize_technologies(value)

    @field_validator("website", mode="before")
    @classmethod
    def validate_website(cls, value: str | None) -> str | None:
        return _normalize_and_validate_url(value, "website")

    @field_validator("careers_page", mode="before")
    @classmethod
    def validate_careers_page(cls, value: str | None) -> str | None:
        return _normalize_and_validate_url(value, "careers_page")

    @field_validator("linkedin_url", mode="before")
    @classmethod
    def validate_linkedin_url(cls, value: str | None) -> str | None:
        return _normalize_and_validate_url(value, "linkedin_url")

    @field_validator("contact_email", mode="before")
    @classmethod
    def validate_contact_email(cls, value: str | None) -> str | None:
        cleaned = _clean_optional_str(value)
        if cleaned is None:
            return None
        try:
            result = validate_email(cleaned, check_deliverability=False)
            return result.normalized
        except EmailNotValidError as exc:
            raise ValueError(f"Invalid contact_email: {exc}") from exc

    @field_validator("internship_status", mode="before")
    @classmethod
    def validate_internship_status(cls, value: str | None) -> str:
        return _match_status(value, INTERNSHIP_STATUSES, "Unknown", "internship_status")

    @field_validator("paid_internship_status", mode="before")
    @classmethod
    def validate_paid_internship_status(cls, value: str | None) -> str:
        return _match_status(value, PAID_INTERNSHIP_STATUSES, "Unknown", "paid_internship_status")

    @field_validator("outreach_status", mode="before")
    @classmethod
    def validate_outreach_status(cls, value: str | None) -> str:
        return _match_status(value, OUTREACH_STATUSES, "Not Contacted", "outreach_status")


class CompanyCreate(CompanyBase):
    pass


class CompanyUpdate(BaseModel):
    company_name: str | None = Field(default=None, min_length=1, max_length=255)
    website: str | None = Field(default=None, max_length=500)
    location: str | None = Field(default=None, max_length=150)
    area: str | None = Field(default=None, max_length=150)
    company_type: str | None = Field(default=None, max_length=100)
    technologies: str | None = Field(default=None, max_length=1000)
    careers_page: str | None = Field(default=None, max_length=500)
    contact_email: str | None = Field(default=None, max_length=255)
    linkedin_url: str | None = Field(default=None, max_length=500)
    internship_status: InternshipStatus | None = None
    paid_internship_status: PaidInternshipStatus | None = None
    relevant_roles: str | None = Field(default=None, max_length=1000)
    source: str | None = Field(default=None, max_length=255)
    last_verified: datetime | None = None
    outreach_status: OutreachStatus | None = None
    notes: str | None = Field(default=None, max_length=5000)

    @field_validator("company_name")
    @classmethod
    def validate_company_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = " ".join(value.strip().split())
        if not cleaned:
            raise ValueError("company_name cannot be blank.")
        return cleaned

    @field_validator("location", "area", "company_type", "relevant_roles", "source", "notes", mode="before")
    @classmethod
    def clean_text_fields(cls, value: str | None) -> str | None:
        return _clean_optional_str(value)

    @field_validator("technologies", mode="before")
    @classmethod
    def clean_technologies(cls, value: str | None) -> str | None:
        return _normalize_technologies(value)

    @field_validator("website", mode="before")
    @classmethod
    def validate_website(cls, value: str | None) -> str | None:
        return _normalize_and_validate_url(value, "website")

    @field_validator("careers_page", mode="before")
    @classmethod
    def validate_careers_page(cls, value: str | None) -> str | None:
        return _normalize_and_validate_url(value, "careers_page")

    @field_validator("linkedin_url", mode="before")
    @classmethod
    def validate_linkedin_url(cls, value: str | None) -> str | None:
        return _normalize_and_validate_url(value, "linkedin_url")

    @field_validator("contact_email", mode="before")
    @classmethod
    def validate_contact_email(cls, value: str | None) -> str | None:
        cleaned = _clean_optional_str(value)
        if cleaned is None:
            return None
        try:
            result = validate_email(cleaned, check_deliverability=False)
            return result.normalized
        except EmailNotValidError as exc:
            raise ValueError(f"Invalid contact_email: {exc}") from exc

    @field_validator("internship_status", mode="before")
    @classmethod
    def validate_internship_status(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _match_status(value, INTERNSHIP_STATUSES, "Unknown", "internship_status")

    @field_validator("paid_internship_status", mode="before")
    @classmethod
    def validate_paid_internship_status(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _match_status(value, PAID_INTERNSHIP_STATUSES, "Unknown", "paid_internship_status")

    @field_validator("outreach_status", mode="before")
    @classmethod
    def validate_outreach_status(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _match_status(value, OUTREACH_STATUSES, "Not Contacted", "outreach_status")


class CompanyRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company_name: str
    website: str | None = None
    location: str | None = None
    area: str | None = None
    company_type: str | None = None
    technologies: str | None = None
    careers_page: str | None = None
    contact_email: str | None = None
    linkedin_url: str | None = None
    internship_status: str
    paid_internship_status: str
    relevant_roles: str | None = None
    source: str | None = None
    last_verified: datetime | None = None
    outreach_status: str
    notes: str | None = None
    created_at: datetime
    updated_at: datetime


class CompanyListResponse(BaseModel):
    items: list[CompanyRead]
    total: int
    skip: int
    limit: int


class CompanyFilterOptions(BaseModel):
    locations: list[str]
    technologies: list[str]
    company_types: list[str]
    outreach_statuses: list[str]
    internship_statuses: list[str]


class DashboardBreakdownItem(BaseModel):
    label: str
    count: int


class DashboardStats(BaseModel):
    total_companies: int
    with_contact_email: int
    not_yet_contacted: int
    verified_companies: int
    by_location: list[DashboardBreakdownItem]
    by_technology: list[DashboardBreakdownItem]


class CSVImportErrorItem(BaseModel):
    row_number: int
    company_name: str | None = None
    error: str


class CSVImportDuplicateItem(BaseModel):
    row_number: int
    company_name: str
    website: str | None = None
    reason: str
    existing_company_id: int | None = None


class CSVImportResponse(BaseModel):
    total_rows: int
    imported_count: int
    duplicate_count: int
    error_count: int
    imported_companies: list[CompanyRead]
    duplicates: list[CSVImportDuplicateItem]
    errors: list[CSVImportErrorItem]
