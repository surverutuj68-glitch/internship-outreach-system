from collections import Counter
from datetime import datetime, timezone

from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import Session

from app.models.company import Company
from app.schemas.company import (
    INTERNSHIP_STATUSES,
    OUTREACH_STATUSES,
    CompanyCreate,
    CompanyFilterOptions,
    CompanyUpdate,
    DashboardBreakdownItem,
    DashboardStats,
)
from app.services.normalization import extract_domain, normalize_company_name


class CompanyNotFoundError(Exception):
    """Raised when a requested company record does not exist."""


class DuplicateCompanyError(Exception):
    """Raised when a company conflicts on normalized name or website domain."""

    def __init__(self, message: str, existing_id: int | None = None) -> None:
        super().__init__(message)
        self.existing_id = existing_id


def _apply_filters(
    stmt,
    *,
    search: str | None = None,
    location: str | None = None,
    technology: str | None = None,
    company_type: str | None = None,
    outreach_status: str | None = None,
    internship_status: str | None = None,
):
    conditions = []

    if search and search.strip():
        pattern = f"%{search.strip()}%"
        conditions.append(Company.company_name.ilike(pattern))

    if location and location.strip():
        loc = location.strip()
        if loc.lower() == "unspecified":
            conditions.append(or_(Company.location.is_(None), Company.location == ""))
        else:
            conditions.append(func.lower(Company.location) == loc.lower())

    if technology and technology.strip():
        tech = technology.strip()
        if tech.lower() == "unspecified":
            conditions.append(or_(Company.technologies.is_(None), Company.technologies == ""))
        else:
            # Match exact comma-delimited technology token regardless of position.
            wrapped = func.lower(", " + func.coalesce(Company.technologies, "") + ", ")
            conditions.append(wrapped.like(f"%, {tech.lower()}, %"))

    if company_type and company_type.strip():
        ctype = company_type.strip()
        if ctype.lower() == "unspecified":
            conditions.append(or_(Company.company_type.is_(None), Company.company_type == ""))
        else:
            conditions.append(func.lower(Company.company_type) == ctype.lower())

    if outreach_status and outreach_status.strip():
        conditions.append(func.lower(Company.outreach_status) == outreach_status.strip().lower())

    if internship_status and internship_status.strip():
        conditions.append(func.lower(Company.internship_status) == internship_status.strip().lower())

    if conditions:
        stmt = stmt.where(and_(*conditions))
    return stmt


def list_companies(
    db: Session,
    *,
    search: str | None = None,
    location: str | None = None,
    technology: str | None = None,
    company_type: str | None = None,
    outreach_status: str | None = None,
    internship_status: str | None = None,
    skip: int = 0,
    limit: int = 50,
) -> tuple[list[Company], int]:
    """Return filtered companies and total matching count."""
    base_stmt = select(Company)
    filtered_stmt = _apply_filters(
        base_stmt,
        search=search,
        location=location,
        technology=technology,
        company_type=company_type,
        outreach_status=outreach_status,
        internship_status=internship_status,
    )

    count_stmt = select(func.count()).select_from(filtered_stmt.subquery())
    total = db.execute(count_stmt).scalar_one()

    items_stmt = (
        filtered_stmt.order_by(Company.updated_at.desc(), Company.id.desc())
        .offset(skip)
        .limit(limit)
    )
    items = list(db.execute(items_stmt).scalars().all())
    return items, total


def list_all_filtered_companies(
    db: Session,
    *,
    search: str | None = None,
    location: str | None = None,
    technology: str | None = None,
    company_type: str | None = None,
    outreach_status: str | None = None,
    internship_status: str | None = None,
) -> list[Company]:
    """Return all companies matching filters (for CSV export)."""
    stmt = _apply_filters(
        select(Company),
        search=search,
        location=location,
        technology=technology,
        company_type=company_type,
        outreach_status=outreach_status,
        internship_status=internship_status,
    ).order_by(Company.company_name.asc(), Company.id.asc())
    return list(db.execute(stmt).scalars().all())


def get_company_by_id(db: Session, company_id: int) -> Company:
    company = db.get(Company, company_id)
    if company is None:
        raise CompanyNotFoundError(f"Company with id {company_id} not found.")
    return company


def find_duplicate_company(
    db: Session,
    *,
    company_name: str,
    website: str | None,
    exclude_id: int | None = None,
) -> tuple[Company | None, str | None]:
    """Check if an existing company matches by normalized name or website domain."""
    target_name = normalize_company_name(company_name)
    target_domain = extract_domain(website)

    stmt = select(Company)
    if exclude_id is not None:
        stmt = stmt.where(Company.id != exclude_id)

    for existing in db.execute(stmt).scalars().all():
        if target_name and normalize_company_name(existing.company_name) == target_name:
            return existing, f"Matches existing company '{existing.company_name}' (normalized name)"
        if target_domain and extract_domain(existing.website) == target_domain:
            return existing, f"Matches existing company '{existing.company_name}' (website domain '{target_domain}')"
    return None, None


def create_company(db: Session, payload: CompanyCreate) -> Company:
    existing, reason = find_duplicate_company(
        db,
        company_name=payload.company_name,
        website=payload.website,
    )
    if existing is not None:
        raise DuplicateCompanyError(reason or "Duplicate company detected.", existing_id=existing.id)

    company = Company(**payload.model_dump())
    db.add(company)
    db.commit()
    db.refresh(company)
    return company


def update_company(db: Session, company_id: int, payload: CompanyUpdate) -> Company:
    company = get_company_by_id(db, company_id)
    updates = payload.model_dump(exclude_unset=True)

    next_name = updates.get("company_name", company.company_name)
    next_website = updates.get("website", company.website)
    existing, reason = find_duplicate_company(
        db,
        company_name=next_name,
        website=next_website,
        exclude_id=company_id,
    )
    if existing is not None:
        raise DuplicateCompanyError(reason or "Duplicate company detected.", existing_id=existing.id)

    for field, value in updates.items():
        setattr(company, field, value)

    db.commit()
    db.refresh(company)
    return company


def verify_company(db: Session, company_id: int) -> Company:
    """Stamp last_verified with the current UTC timestamp."""
    company = get_company_by_id(db, company_id)
    company.last_verified = datetime.now(timezone.utc)
    db.commit()
    db.refresh(company)
    return company


def delete_company(db: Session, company_id: int) -> None:
    company = get_company_by_id(db, company_id)
    db.delete(company)
    db.commit()


def get_filter_options(db: Session) -> CompanyFilterOptions:
    """Collect distinct filter dropdown values from existing companies."""
    rows = db.execute(
        select(Company.location, Company.technologies, Company.company_type)
    ).all()

    locations_map: dict[str, str] = {}
    technologies_map: dict[str, str] = {}
    types_map: dict[str, str] = {}

    for loc, techs, ctype in rows:
        if loc and loc.strip():
            locations_map.setdefault(loc.strip().lower(), loc.strip())
        if techs and techs.strip():
            for token in techs.split(","):
                cleaned = token.strip()
                if cleaned:
                    technologies_map.setdefault(cleaned.lower(), cleaned)
        if ctype and ctype.strip():
            types_map.setdefault(ctype.strip().lower(), ctype.strip())

    return CompanyFilterOptions(
        locations=sorted(locations_map.values(), key=str.lower),
        technologies=sorted(technologies_map.values(), key=str.lower),
        company_types=sorted(types_map.values(), key=str.lower),
        outreach_statuses=list(OUTREACH_STATUSES),
        internship_statuses=list(INTERNSHIP_STATUSES),
    )


def get_dashboard_stats(db: Session) -> DashboardStats:
    """Aggregate Phase 1 dashboard KPIs and category breakdowns."""
    companies = list(db.execute(select(Company)).scalars().all())
    total_companies = len(companies)
    with_contact_email = sum(1 for c in companies if c.contact_email and c.contact_email.strip())
    not_yet_contacted = sum(1 for c in companies if c.outreach_status == "Not Contacted")
    verified_companies = sum(1 for c in companies if c.last_verified is not None)

    location_counts: Counter[str] = Counter()
    tech_counts: Counter[str] = Counter()
    tech_display: dict[str, str] = {}

    for company in companies:
        loc_label = company.location.strip() if company.location and company.location.strip() else "Unspecified"
        location_counts[loc_label] += 1

        if company.technologies and company.technologies.strip():
            seen_in_company: set[str] = set()
            for raw in company.technologies.split(","):
                token = raw.strip()
                if not token:
                    continue
                key = token.lower()
                if key not in seen_in_company:
                    seen_in_company.add(key)
                    tech_display.setdefault(key, token)
                    tech_counts[key] += 1
        else:
            tech_display.setdefault("unspecified", "Unspecified")
            tech_counts["unspecified"] += 1

    by_location = [
        DashboardBreakdownItem(label=label, count=count)
        for label, count in sorted(location_counts.items(), key=lambda x: (-x[1], x[0].lower()))
    ]
    by_technology = [
        DashboardBreakdownItem(label=tech_display[key], count=count)
        for key, count in sorted(tech_counts.items(), key=lambda x: (-x[1], tech_display[x[0]].lower()))
    ]

    return DashboardStats(
        total_companies=total_companies,
        with_contact_email=with_contact_email,
        not_yet_contacted=not_yet_contacted,
        verified_companies=verified_companies,
        by_location=by_location,
        by_technology=by_technology,
    )
