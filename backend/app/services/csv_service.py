import csv
import io
from datetime import datetime, timezone

from pydantic import ValidationError
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.company import Company
from app.schemas.company import (
    CSVImportDuplicateItem,
    CSVImportErrorItem,
    CSVImportResponse,
    CompanyCreate,
    CompanyRead,
)
from app.services.normalization import extract_domain, normalize_company_name

CSV_IMPORT_FIELDS = [
    "company_name",
    "website",
    "location",
    "area",
    "company_type",
    "technologies",
    "careers_page",
    "contact_email",
    "linkedin_url",
    "internship_status",
    "paid_internship_status",
    "relevant_roles",
    "source",
    "last_verified",
    "outreach_status",
    "notes",
]

CSV_EXPORT_FIELDS = ["id", *CSV_IMPORT_FIELDS, "created_at", "updated_at"]

_HEADER_ALIASES = {
    "company": "company_name",
    "name": "company_name",
    "company name": "company_name",
    "company_name": "company_name",
    "website": "website",
    "url": "website",
    "location": "location",
    "city": "location",
    "area": "area",
    "company type": "company_type",
    "company_type": "company_type",
    "type": "company_type",
    "technologies": "technologies",
    "tech stack": "technologies",
    "tech_stack": "technologies",
    "careers page": "careers_page",
    "careers_page": "careers_page",
    "careers": "careers_page",
    "contact email": "contact_email",
    "contact_email": "contact_email",
    "email": "contact_email",
    "linkedin url": "linkedin_url",
    "linkedin_url": "linkedin_url",
    "linkedin": "linkedin_url",
    "internship status": "internship_status",
    "internship_status": "internship_status",
    "paid internship status": "paid_internship_status",
    "paid_internship_status": "paid_internship_status",
    "relevant roles": "relevant_roles",
    "relevant_roles": "relevant_roles",
    "roles": "relevant_roles",
    "source": "source",
    "last verified": "last_verified",
    "last_verified": "last_verified",
    "outreach status": "outreach_status",
    "outreach_status": "outreach_status",
    "notes": "notes",
}


class CSVParseError(Exception):
    """Raised when the uploaded CSV file cannot be decoded or lacks required structure."""


def _parse_last_verified(raw_value: str | None) -> datetime | None:
    if not raw_value or not raw_value.strip():
        return None
    text = raw_value.strip()
    try:
        parsed = datetime.fromisoformat(text.replace("Z", "+00:00"))
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)
        return parsed
    except ValueError:
        for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%Y/%m/%d"):
            try:
                return datetime.strptime(text, fmt).replace(tzinfo=timezone.utc)
            except ValueError:
                continue
    raise ValueError("last_verified must be a valid ISO date/datetime (e.g. 2026-12-07).")


def _format_validation_error(exc: ValidationError) -> str:
    messages: list[str] = []
    for err in exc.errors():
        loc = ".".join(str(part) for part in err.get("loc", [])) or "row"
        msg = err.get("msg", "Invalid value")
        messages.append(f"{loc}: {msg}")
    return "; ".join(messages)


def import_companies_from_csv(db: Session, file_bytes: bytes) -> CSVImportResponse:
    """Validate and import company records from a CSV byte payload."""
    if not file_bytes or not file_bytes.strip():
        raise CSVParseError("The uploaded CSV file is empty.")

    try:
        text = file_bytes.decode("utf-8-sig")
    except UnicodeDecodeError as exc:
        raise CSVParseError("CSV file must be UTF-8 encoded.") from exc

    reader = csv.DictReader(io.StringIO(text))
    if not reader.fieldnames:
        raise CSVParseError("CSV file is missing a header row.")

    mapped_headers: dict[str, str] = {}
    for header in reader.fieldnames:
        if header is None:
            continue
        normalized_header = " ".join(header.strip().lower().replace("_", " ").split())
        canonical = _HEADER_ALIASES.get(header.strip().lower()) or _HEADER_ALIASES.get(normalized_header)
        if canonical:
            mapped_headers[header] = canonical

    if "company_name" not in mapped_headers.values():
        raise CSVParseError("CSV must contain a 'company_name' column.")

    existing_rows = db.execute(
        select(Company.id, Company.company_name, Company.website)
    ).all()
    seen_names: dict[str, tuple[int | None, str]] = {}
    seen_domains: dict[str, tuple[int | None, str]] = {}

    for comp_id, comp_name, comp_website in existing_rows:
        norm_name = normalize_company_name(comp_name)
        if norm_name:
            seen_names.setdefault(norm_name, (comp_id, comp_name))
        domain = extract_domain(comp_website)
        if domain:
            seen_domains.setdefault(domain, (comp_id, comp_name))

    staged_companies: list[Company] = []
    duplicates: list[CSVImportDuplicateItem] = []
    errors: list[CSVImportErrorItem] = []
    total_rows = 0

    for row_number, raw_row in enumerate(reader, start=2):
        # Ignore completely blank lines in CSV files.
        if not any(val and str(val).strip() for val in raw_row.values()):
            continue

        total_rows += 1
        row_payload: dict[str, object] = {}
        for orig_col, canonical_col in mapped_headers.items():
            raw_val = raw_row.get(orig_col)
            if isinstance(raw_val, str):
                raw_val = raw_val.strip()
            row_payload[canonical_col] = raw_val if raw_val != "" else None

        raw_name_display = str(row_payload.get("company_name") or "").strip() or None

        try:
            if "last_verified" in row_payload and isinstance(row_payload["last_verified"], str):
                row_payload["last_verified"] = _parse_last_verified(row_payload["last_verified"])
            validated = CompanyCreate(**row_payload)
        except ValueError as exc:
            if isinstance(exc, ValidationError):
                error_msg = _format_validation_error(exc)
            else:
                error_msg = str(exc)
            errors.append(
                CSVImportErrorItem(
                    row_number=row_number,
                    company_name=raw_name_display,
                    error=error_msg,
                )
            )
            continue

        norm_name = normalize_company_name(validated.company_name)
        domain = extract_domain(validated.website)

        if norm_name and norm_name in seen_names:
            existing_id, existing_name = seen_names[norm_name]
            duplicates.append(
                CSVImportDuplicateItem(
                    row_number=row_number,
                    company_name=validated.company_name,
                    website=validated.website,
                    reason=f"Duplicate normalized company name ('{norm_name}' matches '{existing_name}')",
                    existing_company_id=existing_id,
                )
            )
            continue

        if domain and domain in seen_domains:
            existing_id, existing_name = seen_domains[domain]
            duplicates.append(
                CSVImportDuplicateItem(
                    row_number=row_number,
                    company_name=validated.company_name,
                    website=validated.website,
                    reason=f"Duplicate website domain ('{domain}' matches '{existing_name}')",
                    existing_company_id=existing_id,
                )
            )
            continue

        company = Company(**validated.model_dump())
        staged_companies.append(company)
        if norm_name:
            seen_names[norm_name] = (None, validated.company_name)
        if domain:
            seen_domains[domain] = (None, validated.company_name)

    if staged_companies:
        db.add_all(staged_companies)
        db.commit()
        for company in staged_companies:
            db.refresh(company)

    return CSVImportResponse(
        total_rows=total_rows,
        imported_count=len(staged_companies),
        duplicate_count=len(duplicates),
        error_count=len(errors),
        imported_companies=[CompanyRead.model_validate(c) for c in staged_companies],
        duplicates=duplicates,
        errors=errors,
    )


def export_companies_to_csv(companies: list[Company]) -> str:
    """Serialize a list of Company records to a CSV string."""
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(CSV_EXPORT_FIELDS)

    for company in companies:
        writer.writerow(
            [
                company.id,
                company.company_name,
                company.website or "",
                company.location or "",
                company.area or "",
                company.company_type or "",
                company.technologies or "",
                company.careers_page or "",
                company.contact_email or "",
                company.linkedin_url or "",
                company.internship_status,
                company.paid_internship_status,
                company.relevant_roles or "",
                company.source or "",
                company.last_verified.isoformat() if company.last_verified else "",
                company.outreach_status,
                company.notes or "",
                company.created_at.isoformat() if company.created_at else "",
                company.updated_at.isoformat() if company.updated_at else "",
            ]
        )
    return output.getvalue()


def generate_csv_template() -> str:
    """Return a blank CSV template with canonical import headers."""
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(CSV_IMPORT_FIELDS)
    return output.getvalue()
