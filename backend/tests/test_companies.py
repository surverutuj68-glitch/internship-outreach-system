from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import Base, get_db
from app.main import create_app


@pytest.fixture()
def client(tmp_path: Path):
    db_file = tmp_path / "test_outreach.db"
    engine = create_engine(
        f"sqlite:///{db_file.as_posix()}",
        connect_args={"check_same_thread": False},
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    app = create_app()

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    Base.metadata.drop_all(bind=engine)
    engine.dispose()


def test_health_check(client: TestClient):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_create_company_defaults_and_validation(client: TestClient):
    res = client.post(
        "/api/companies",
        json={
            "company_name": "  Northstar Robotics Inc.  ",
            "website": "northstar.dev",
            "location": "Pune",
            "technologies": "Python, FastAPI, python, React",
            "source": "College Placement Portal",
        },
    )
    assert res.status_code == 201, res.text
    data = res.json()
    assert data["company_name"] == "Northstar Robotics Inc."
    assert data["website"] == "https://northstar.dev"
    assert data["technologies"] == "Python, FastAPI, React"
    assert data["internship_status"] == "Unknown"
    assert data["paid_internship_status"] == "Unknown"
    assert data["outreach_status"] == "Not Contacted"
    assert data["contact_email"] is None
    assert data["last_verified"] is None
    assert data["source"] == "College Placement Portal"

    # Duplicate normalized name should return 409
    dup_name = client.post("/api/companies", json={"company_name": "northstar robotics"})
    assert dup_name.status_code == 409

    # Duplicate domain should return 409
    dup_domain = client.post(
        "/api/companies",
        json={"company_name": "Different Name", "website": "https://www.northstar.dev"},
    )
    assert dup_domain.status_code == 409

    # Invalid email and URL should return 422
    bad_email = client.post(
        "/api/companies",
        json={"company_name": "Valid Name", "contact_email": "not-an-email"},
    )
    assert bad_email.status_code == 422

    bad_url = client.post(
        "/api/companies",
        json={"company_name": "Valid Name", "website": "invalid url with spaces"},
    )
    assert bad_url.status_code == 422


def test_crud_search_filter_verify_and_stats(client: TestClient):
    c1 = client.post(
        "/api/companies",
        json={
            "company_name": "Alpha Systems",
            "location": "Bengaluru",
            "company_type": "Product",
            "technologies": "Java, Spring Boot",
            "contact_email": "careers@alphasys.example",
            "outreach_status": "Not Contacted",
            "source": "LinkedIn",
        },
    ).json()
    c2 = client.post(
        "/api/companies",
        json={
            "company_name": "Beta Web Studio",
            "location": "Pune",
            "company_type": "Startup",
            "technologies": "JavaScript, React, Node.js",
            "outreach_status": "Contacted",
            "source": "Company Website",
        },
    ).json()

    # Exact technology match: "Java" must return Alpha Systems, NOT Beta Web Studio (JavaScript)
    java_res = client.get("/api/companies", params={"technology": "Java"})
    assert java_res.status_code == 200
    java_items = java_res.json()["items"]
    assert len(java_items) == 1
    assert java_items[0]["id"] == c1["id"]

    # Search & location filter
    pune_res = client.get("/api/companies", params={"search": "Beta", "location": "Pune"})
    assert pune_res.status_code == 200
    assert pune_res.json()["total"] == 1
    assert pune_res.json()["items"][0]["id"] == c2["id"]

    # Manual verification stamps last_verified
    verify_res = client.post(f"/api/companies/{c1['id']}/verify")
    assert verify_res.status_code == 200
    assert verify_res.json()["last_verified"] is not None

    # Update company
    upd_res = client.put(
        f"/api/companies/{c2['id']}",
        json={"paid_internship_status": "Paid", "notes": "Confirmed stipend on careers page"},
    )
    assert upd_res.status_code == 200
    assert upd_res.json()["paid_internship_status"] == "Paid"

    # Dashboard stats
    stats_res = client.get("/api/dashboard/stats")
    assert stats_res.status_code == 200
    stats = stats_res.json()
    assert stats["total_companies"] == 2
    assert stats["with_contact_email"] == 1
    assert stats["not_yet_contacted"] == 1
    assert stats["verified_companies"] == 1
    assert {item["label"]: item["count"] for item in stats["by_location"]} == {
        "Bengaluru": 1,
        "Pune": 1,
    }

    # Filter options
    filters_res = client.get("/api/companies/filters")
    assert filters_res.status_code == 200
    assert "Bengaluru" in filters_res.json()["locations"]
    assert "JavaScript" in filters_res.json()["technologies"]

    # Delete company
    del_res = client.delete(f"/api/companies/{c2['id']}")
    assert del_res.status_code == 204
    assert client.get(f"/api/companies/{c2['id']}").status_code == 404


def test_csv_import_deduplication_validation_and_export(client: TestClient):
    # Pre-seed one company
    client.post(
        "/api/companies",
        json={
            "company_name": "Existing Labs Pvt Ltd",
            "website": "https://existinglabs.io",
            "location": "Mumbai",
        },
    )

    csv_content = (
        "company_name,website,location,company_type,technologies,contact_email,source\n"
        "Existing Labs,https://other.example,Mumbai,Startup,Python,,Manual\n"
        "New Name Same Domain,https://www.existinglabs.io,Pune,Startup,Go,,LinkedIn\n"
        "Valid Cloud Co,https://validcloud.dev,Hyderabad,SaaS,\"Python, React\",hr@validcloud.dev,Careers Page\n"
        "Valid Cloud Corp,https://another-valid.dev,Hyderabad,SaaS,Python,,Duplicate in CSV\n"
        ",https://missingname.dev,Pune,Startup,Rust,,Bad Row\n"
        "Bad Email Co,https://bademail.dev,Delhi,Product,C++,invalid-email,Bad Row\n"
    )

    imp_res = client.post(
        "/api/companies/import",
        files={"file": ("companies.csv", csv_content.encode("utf-8"), "text/csv")},
    )
    assert imp_res.status_code == 200, imp_res.text
    report = imp_res.json()
    assert report["total_rows"] == 6
    assert report["imported_count"] == 1
    assert report["duplicate_count"] == 3
    assert report["error_count"] == 2
    assert report["imported_companies"][0]["company_name"] == "Valid Cloud Co"
    assert report["imported_companies"][0]["paid_internship_status"] == "Unknown"

    # Filtered CSV export (only Hyderabad)
    exp_res = client.get("/api/companies/export", params={"location": "Hyderabad"})
    assert exp_res.status_code == 200
    assert "text/csv" in exp_res.headers["content-type"]
    lines = exp_res.text.strip().splitlines()
    assert len(lines) == 2
    assert "Valid Cloud Co" in lines[1]
    assert "Existing Labs" not in exp_res.text

    # Template download
    tpl_res = client.get("/api/companies/template")
    assert tpl_res.status_code == 200
    assert "company_name,website,location" in tpl_res.text
