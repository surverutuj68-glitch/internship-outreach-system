import { API_BASE, apiRequest, buildQueryString } from "./client.js";

export function fetchDashboardStats() {
  return apiRequest("/dashboard/stats");
}

export function fetchCompanies(params = {}) {
  const qs = buildQueryString(params);
  return apiRequest(`/companies${qs}`);
}

export function fetchFilterOptions() {
  return apiRequest("/companies/filters");
}

export function fetchCompanyById(id) {
  return apiRequest(`/companies/${id}`);
}

export function createCompany(payload) {
  return apiRequest("/companies", {
    method: "POST",
    body: payload,
  });
}

export function updateCompany(id, payload) {
  return apiRequest(`/companies/${id}`, {
    method: "PUT",
    body: payload,
  });
}

export function verifyCompany(id) {
  return apiRequest(`/companies/${id}/verify`, {
    method: "POST",
  });
}

export function deleteCompany(id) {
  return apiRequest(`/companies/${id}`, {
    method: "DELETE",
  });
}

export function importCompaniesCsv(file) {
  const formData = new FormData();
  formData.append("file", file);
  return apiRequest("/companies/import", {
    method: "POST",
    body: formData,
  });
}

export function getExportCsvUrl(filters = {}) {
  const { search, location, technology, company_type, outreach_status, internship_status } = filters;
  const qs = buildQueryString({
    search,
    location,
    technology,
    company_type,
    outreach_status,
    internship_status,
  });
  return `${API_BASE}/companies/export${qs}`;
}

export function getCsvTemplateUrl() {
  return `${API_BASE}/companies/template`;
}
