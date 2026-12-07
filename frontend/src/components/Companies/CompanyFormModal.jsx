import { useEffect, useState } from "react";
import { X } from "lucide-react";
import {
  COMPANY_TYPE_SUGGESTIONS,
  EMPTY_COMPANY_FORM,
  INTERNSHIP_STATUS_OPTIONS,
  OUTREACH_STATUS_OPTIONS,
  PAID_INTERNSHIP_STATUS_OPTIONS,
} from "../../constants/companyOptions.js";

function toFormState(company) {
  if (!company) return { ...EMPTY_COMPANY_FORM };
  return {
    company_name: company.company_name || "",
    website: company.website || "",
    location: company.location || "",
    area: company.area || "",
    company_type: company.company_type || "",
    technologies: company.technologies || "",
    careers_page: company.careers_page || "",
    contact_email: company.contact_email || "",
    linkedin_url: company.linkedin_url || "",
    internship_status: company.internship_status || "Unknown",
    paid_internship_status: company.paid_internship_status || "Unknown",
    relevant_roles: company.relevant_roles || "",
    source: company.source || "",
    outreach_status: company.outreach_status || "Not Contacted",
    notes: company.notes || "",
  };
}

export default function CompanyFormModal({
  open,
  initialCompany,
  submitting,
  serverError,
  onSubmit,
  onClose,
}) {
  const [form, setForm] = useState(EMPTY_COMPANY_FORM);
  const [clientError, setClientError] = useState("");

  useEffect(() => {
    if (open) {
      setForm(toFormState(initialCompany));
      setClientError("");
    }
  }, [open, initialCompany]);

  if (!open) return null;

  const isEdit = Boolean(initialCompany);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.company_name.trim()) {
      setClientError("Company name is required.");
      return;
    }
    setClientError("");
    const payload = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [
        key,
        typeof value === "string" && value.trim() === "" ? null : value.trim(),
      ])
    );
    payload.company_name = form.company_name.trim();
    onSubmit(payload);
  };

  const displayError = clientError || serverError;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {isEdit ? `Edit ${initialCompany.company_name}` : "Add New Company"}
            </h2>
            <p className="text-xs text-slate-500">
              Leave unknown fields blank. Do not mark paid status without verified evidence.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {displayError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {displayError}
            </div>
          )}

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Company Identity &amp; Location
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700">
                  Company Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.company_name}
                  onChange={handleChange("company_name")}
                  placeholder="e.g. Acme Systems Pvt Ltd"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Website</label>
                <input
                  type="text"
                  value={form.website}
                  onChange={handleChange("website")}
                  placeholder="https://example.com"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Company Type</label>
                <input
                  type="text"
                  list="company-type-suggestions"
                  value={form.company_type}
                  onChange={handleChange("company_type")}
                  placeholder="Product, Startup, SaaS..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
                <datalist id="company-type-suggestions">
                  {COMPANY_TYPE_SUGGESTIONS.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Location (City)</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={handleChange("location")}
                  placeholder="e.g. Pune, Bengaluru, Remote"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Area / Locality</label>
                <input
                  type="text"
                  value={form.area}
                  onChange={handleChange("area")}
                  placeholder="e.g. Baner, HSR Layout"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Contact &amp; Links
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Contact Email</label>
                <input
                  type="email"
                  value={form.contact_email}
                  onChange={handleChange("contact_email")}
                  placeholder="careers@company.com"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Careers Page</label>
                <input
                  type="text"
                  value={form.careers_page}
                  onChange={handleChange("careers_page")}
                  placeholder="https://company.com/careers"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700">LinkedIn URL</label>
                <input
                  type="text"
                  value={form.linkedin_url}
                  onChange={handleChange("linkedin_url")}
                  placeholder="https://linkedin.com/company/..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Tech Stack &amp; Internship Details
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700">
                  Technologies <span className="text-xs font-normal text-slate-400">(comma-separated)</span>
                </label>
                <input
                  type="text"
                  value={form.technologies}
                  onChange={handleChange("technologies")}
                  placeholder="Python, FastAPI, React, PostgreSQL"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Relevant Roles</label>
                <input
                  type="text"
                  value={form.relevant_roles}
                  onChange={handleChange("relevant_roles")}
                  placeholder="Software Engineer Intern, Backend Intern"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Internship Status</label>
                <select
                  value={form.internship_status}
                  onChange={handleChange("internship_status")}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                >
                  {INTERNSHIP_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Paid Internship Status</label>
                <select
                  value={form.paid_internship_status}
                  onChange={handleChange("paid_internship_status")}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                >
                  {PAID_INTERNSHIP_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Outreach &amp; Data Provenance
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Outreach Status</label>
                <select
                  value={form.outreach_status}
                  onChange={handleChange("outreach_status")}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                >
                  {OUTREACH_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Record Source</label>
                <input
                  type="text"
                  value={form.source}
                  onChange={handleChange("source")}
                  placeholder="e.g. Company Careers Page, LinkedIn, Referral"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Notes</label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={handleChange("notes")}
                  placeholder="Evidence for paid status, hiring timeline, contact person notes..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? "Saving..." : isEdit ? "Save Changes" : "Create Company"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
