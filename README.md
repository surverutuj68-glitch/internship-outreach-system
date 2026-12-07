# Internship Outreach System

A production-oriented Internship Outreach Automation System designed to help final-year Computer Engineering students discover companies, manage internship leads, personalize outreach, and track applications.

**Current Scope:** Phase 1 — **Company Database Management System**

---

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, Lucide Icons
- **Backend:** Python 3.12, FastAPI, Pydantic v2, Uvicorn
- **Database:** SQLite with SQLAlchemy 2.x

---

## Project Structure

```text
internship-outreach-system/
├── backend/
│   ├── app/
│   │   ├── core/          # Configuration & SQLAlchemy session setup
│   │   ├── models/        # SQLAlchemy ORM models (Company)
│   │   ├── routers/       # Modular FastAPI routers (dashboard, companies)
│   │   ├── schemas/       # Pydantic validation & response schemas
│   │   ├── services/      # Business logic, normalization, CSV import/export
│   │   └── main.py        # FastAPI application entrypoint
│   ├── tests/             # Pytest API & service test suite
│   ├── pytest.ini
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/           # Fetch client & endpoint wrappers
│   │   ├── components/    # Modular Layout, Dashboard, Companies & CSV UI
│   │   ├── constants/     # Status options, defaults & badge styles
│   │   ├── App.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js     # Includes /api proxy to FastAPI backend
├── PROJECT_CONTEXT.md
└── README.md
```

---

## Phase 1 Features

1. **Dashboard Overview**
   - Total companies tracked
   - Companies with publicly available contact emails
   - Companies not yet contacted
   - Manually verified records count
   - Interactive breakdowns by **Location** and **Technology Category**
2. **Company Management**
   - Add, edit, view full details, verify, and delete company records
   - Search by company name
   - Multi-filter by location, exact technology token, company type, and outreach status
   - Strict data-quality defaults (`Unknown` for unverified internship/paid statuses, `NULL` for missing optional fields, preserved `source`)
3. **CSV Import & Export**
   - Downloadable CSV import template
   - Row-by-row validation with error reporting
   - Automatic duplicate detection using normalized company names (ignoring punctuation/legal suffixes) and normalized website domains
   - Filtered and full CSV export

---

## Setup & Run Instructions

### 1. Backend Setup (FastAPI + SQLite)

From the project root (`internship-outreach-system/`):

```powershell
# Create virtual environment (if not already created)
C:\Users\RUTUJ\AppData\Local\Programs\Python\Python312\python.exe -m venv backend\.venv

# Install dependencies
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt

# Start the FastAPI server (http://127.0.0.1:8000)
Set-Location backend
.\.venv\Scripts\uvicorn.exe app.main:app --reload --host 127.0.0.1 --port 8000
```

Interactive API documentation is available at `http://127.0.0.1:8000/docs`.

### 2. Frontend Setup (React + Vite)

In a second terminal from the project root:

```powershell
npm --prefix frontend install
npm --prefix frontend run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://127.0.0.1:8000`.

### 3. Running Tests & Production Build

```powershell
# Backend tests
Set-Location backend
.\.venv\Scripts\python.exe -m pytest tests -v

# Frontend production build
npm --prefix frontend run build
```
