from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.company import (
    CSVImportResponse,
    CompanyCreate,
    CompanyFilterOptions,
    CompanyListResponse,
    CompanyRead,
    CompanyUpdate,
)
from app.services import company_service, csv_service
from app.services.company_service import CompanyNotFoundError, DuplicateCompanyError
from app.services.csv_service import CSVParseError

router = APIRouter(prefix="/companies", tags=["companies"])


@router.get("", response_model=CompanyListResponse)
def list_companies(
    search: str | None = Query(default=None, description="Search by company name"),
    location: str | None = Query(default=None, description="Filter by location"),
    technology: str | None = Query(default=None, description="Filter by technology"),
    company_type: str | None = Query(default=None, description="Filter by company type"),
    outreach_status: str | None = Query(default=None, description="Filter by outreach status"),
    internship_status: str | None = Query(default=None, description="Filter by internship status"),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
) -> CompanyListResponse:
    items, total = company_service.list_companies(
        db,
        search=search,
        location=location,
        technology=technology,
        company_type=company_type,
        outreach_status=outreach_status,
        internship_status=internship_status,
        skip=skip,
        limit=limit,
    )
    return CompanyListResponse(
        items=[CompanyRead.model_validate(item) for item in items],
        total=total,
        skip=skip,
        limit=limit,
    )


@router.get("/filters", response_model=CompanyFilterOptions)
def get_filter_options(db: Session = Depends(get_db)) -> CompanyFilterOptions:
    return company_service.get_filter_options(db)


@router.get("/template")
def download_csv_template() -> Response:
    csv_content = csv_service.generate_csv_template()
    return Response(
        content=csv_content,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="companies_import_template.csv"'},
    )


@router.get("/export")
def export_companies_csv(
    search: str | None = Query(default=None),
    location: str | None = Query(default=None),
    technology: str | None = Query(default=None),
    company_type: str | None = Query(default=None),
    outreach_status: str | None = Query(default=None),
    internship_status: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> Response:
    companies = company_service.list_all_filtered_companies(
        db,
        search=search,
        location=location,
        technology=technology,
        company_type=company_type,
        outreach_status=outreach_status,
        internship_status=internship_status,
    )
    csv_content = csv_service.export_companies_to_csv(companies)
    return Response(
        content=csv_content,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="companies_export.csv"'},
    )


@router.post("/import", response_model=CSVImportResponse)
async def import_companies_csv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
) -> CSVImportResponse:
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a valid .csv file.",
        )

    content = await file.read()
    try:
        return csv_service.import_companies_from_csv(db, content)
    except CSVParseError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.get("/{company_id}", response_model=CompanyRead)
def get_company(company_id: int, db: Session = Depends(get_db)) -> CompanyRead:
    try:
        company = company_service.get_company_by_id(db, company_id)
        return CompanyRead.model_validate(company)
    except CompanyNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.post("", response_model=CompanyRead, status_code=status.HTTP_201_CREATED)
def create_company(payload: CompanyCreate, db: Session = Depends(get_db)) -> CompanyRead:
    try:
        company = company_service.create_company(db, payload)
        return CompanyRead.model_validate(company)
    except DuplicateCompanyError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from exc


@router.put("/{company_id}", response_model=CompanyRead)
def update_company(
    company_id: int,
    payload: CompanyUpdate,
    db: Session = Depends(get_db),
) -> CompanyRead:
    try:
        company = company_service.update_company(db, company_id, payload)
        return CompanyRead.model_validate(company)
    except CompanyNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
    except DuplicateCompanyError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from exc


@router.post("/{company_id}/verify", response_model=CompanyRead)
def verify_company(company_id: int, db: Session = Depends(get_db)) -> CompanyRead:
    try:
        company = company_service.verify_company(db, company_id)
        return CompanyRead.model_validate(company)
    except CompanyNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.delete("/{company_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_company(company_id: int, db: Session = Depends(get_db)) -> Response:
    try:
        company_service.delete_company(db, company_id)
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    except CompanyNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
