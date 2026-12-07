# PROJECT_CONTEXT.md — Internship Outreach System

## Overview
- **Project Name:** Internship Outreach System
- **Current Phase:** Phase 1 — Company Database Management System (Completed)
- **Purpose:** Manage target companies, track internship & outreach statuses with strict data-quality rules (no fabricated data, `Unknown` default for unverified paid/internship statuses, preserved record `source`, manual verification timestamps), and support bulk CSV import/export with deduplication.

---

## Architecture

### Backend (`backend/`)
- **Framework:** FastAPI with modular routers under `app/routers/`.
- **Persistence:** SQLite (`backend/internship_outreach.db`, configurable via `DATABASE_URL`) managed with SQLAlchemy 2.x (`app/core/database.py`). Tables are initialized via FastAPI lifespan (`Base.metadata.create_all`).
- **Schema (`companies` table in `app/models/company.py`):**
  - `id`, `company_name` (indexed, NOT NULL), `website`, `location` (indexed), `area`, `company_type` (indexed), `technologies`, `careers_page`, `contact_email`, `linkedin_url`, `internship_status` (default `"Unknown"`), `paid_internship_status` (default `"Unknown"`), `relevant_roles`, `source`, `last_verified`, `outreach_status` (default `"Not Contacted"`), `notes`, `created_at`, `updated_at`.
- **Validation (`app/schemas/company.py`):**
  - Pydantic v2 validators normalize URLs (prepending `https://` when scheme omitted and rejecting invalid domains/spaces), validate emails via `email-validator`, deduplicate comma-separated technology tags while preserving order, and enforce valid status values.
- **Services (`app/services/`):**
  - `normalization.py`: `normalize_company_name` (lowercase, `&` → `and`, punctuation removal, legal suffix stripping) and `extract_domain` (lowercase host without `www.` or port).
  - `company_service.py`: CRUD, duplicate checks (`409 Conflict` on normalized name or domain match), exact token filtering for technologies, manual verification (`verify_company`), filter option aggregation, and dashboard statistics.
  - `csv_service.py`: UTF-8 CSV import with flexible header aliases, row-level validation, deduplication against both existing DB rows and earlier rows in the same CSV, filtered CSV export, and blank CSV template generation.

### Frontend (`frontend/`)
- **Framework:** React 19 + Vite 6 + Tailwind CSS v4 (`@tailwindcss/vite`).
- **API Proxy:** `frontend/vite.config.js` proxies `/api` and `/health` to `http://127.0.0.1:8000`.
- **Views & Components (`frontend/src/`):**
  - `App.jsx`: Top-level state, view switching (`dashboard`, `companies`, `csv`), debounced search, toast notifications, and modal orchestration.
  - `components/Dashboard/`: KPI cards (`Total Companies`, `With Contact Email`, `Not Yet Contacted`, `Verified Records`) and clickable `Companies by Location` / `Companies by Technology Category` breakdowns.
  - `components/Companies/`: Search + multi-filter bar, responsive table with pagination, full 19-field `CompanyDetailModal`, validated `CompanyFormModal`, and `ConfirmDialog`.
  - `components/ImportExport/`: `CsvImportExportView` with template download, CSV upload, structured import summary (imported, duplicates skipped, validation errors), and filtered/full CSV export.

---

## Important File Paths
- `backend/app/main.py` — FastAPI app factory, CORS, router registration
- `backend/app/core/config.py` — Settings (`DATABASE_URL`, `CORS_ORIGINS`)
- `backend/app/core/database.py` — SQLAlchemy engine, `SessionLocal`, `get_db`
- `backend/app/models/company.py` — `Company` ORM model
- `backend/app/schemas/company.py` — Pydantic request/response/report schemas
- `backend/app/services/normalization.py` — Name & domain normalization utilities
- `backend/app/services/company_service.py` — CRUD, filtering, verification, dashboard stats
- `backend/app/services/csv_service.py` — CSV import, deduplication, export, template
- `backend/app/routers/companies.py` — `/api/companies/*` endpoints
- `backend/app/routers/dashboard.py` — `/api/dashboard/stats` endpoint
- `backend/tests/test_companies.py` — Backend API & CSV test suite
- `frontend/vite.config.js` — Vite + Tailwind + API proxy config
- `frontend/src/api/companies.js` — Frontend API client functions
- `frontend/src/App.jsx` — Root SaaS layout & state coordinator

---

## Commands
- **Run Backend Dev Server:** `Set-Location backend; .\.venv\Scripts\uvicorn.exe app.main:app --reload --host 127.0.0.1 --port 8000`
- **Run Frontend Dev Server:** `npm --prefix frontend run dev`
- **Run Backend Tests:** `Set-Location backend; .\.venv\Scripts\python.exe -m pytest tests -v`
- **Build Frontend Production Bundle:** `npm --prefix frontend run build`

---

## Completed Work (Phase 1)
- [x] Verified environment (`Node v26.13.0`, `npm 11.20.0`, `Python 3.12.10`) and configured `backend\.venv`.
- [x] Created `companies` SQLite schema via SQLAlchemy with all 19 required columns and data-integrity defaults.
- [x] Built modular FastAPI routers for Company CRUD, manual verification, filter metadata, dashboard stats, and CSV template/import/export.
- [x] Implemented normalized company name and website domain duplicate detection.
- [x] Built React + Tailwind CSS SaaS dashboard UI with Dashboard, Companies Management, Detail/Edit/Add Modals, and CSV Import/Export views.
- [x] Verified backend `pytest` suite (4/4 tests passing) and frontend `vite build`.

---

## Pending Tasks (Future Phases — Not Started)
- [ ] Phase 2+: Company discovery / automated scraping workflows (with explicit verification gates)
- [ ] AI-assisted resume tailoring and cold email drafting
- [ ] Gmail integration & automated outreach/follow-up tracking
- [ ] User authentication / multi-user support if deployed beyond local single-user use
