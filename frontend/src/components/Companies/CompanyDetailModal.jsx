import { CheckCircle2, ExternalLink, Pencil, Trash2, X } from "lucide-react";
import StatusBadge from "../Common/StatusBadge.jsx";

function DetailField({ label, value, href }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-1 text-sm text-slate-800 break-words">
        {href && value ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
          >
            {value}
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </a>
        ) : value ? (
          value
        ) : (
          <span className="text-slate-400">—</span>
        )}
      </dd>
    </div>
  );
}

export default function CompanyDetailModal({
  company,
  onClose,
  onEdit,
  onVerify,
  onDelete,
  verifying,
}) {
  if (!company) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{company.company_name}</h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <StatusBadge type="outreach" value={company.outreach_status} />
              <StatusBadge type="internship" value={company.internship_status} />
              <StatusBadge type="paid" value={company.paid_internship_status} />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close detail modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <DetailField label="Website" value={company.website} href={company.website} />
            <DetailField label="Company Type" value={company.company_type} />
            <DetailField label="Location" value={company.location} />
            <DetailField label="Area" value={company.area} />
            <DetailField
              label="Contact Email"
              value={company.contact_email}
              href={company.contact_email ? `mailto:${company.contact_email}` : null}
            />
            <DetailField label="Careers Page" value={company.careers_page} href={company.careers_page} />
            <DetailField label="LinkedIn" value={company.linkedin_url} href={company.linkedin_url} />
            <DetailField label="Source" value={company.source} />
            <div className="sm:col-span-2">
              <DetailField label="Technologies" value={company.technologies} />
            </div>
            <div className="sm:col-span-2">
              <DetailField label="Relevant Roles" value={company.relevant_roles} />
            </div>
            <DetailField
              label="Last Verified"
              value={
                company.last_verified
                  ? new Date(company.last_verified).toLocaleString()
                  : "Not verified yet"
              }
            />
            <DetailField
              label="Created / Updated"
              value={`${new Date(company.created_at).toLocaleDateString()} · Updated ${new Date(
                company.updated_at
              ).toLocaleDateString()}`}
            />
            <div className="sm:col-span-2">
              <DetailField label="Notes" value={company.notes} />
            </div>
          </dl>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={() => onDelete(company)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-sm font-medium text-rose-700 hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onVerify(company)}
              disabled={verifying}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              {verifying ? "Verifying..." : "Mark Verified"}
            </button>
            <button
              type="button"
              onClick={() => onEdit(company)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
