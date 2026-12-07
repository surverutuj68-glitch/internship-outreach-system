import { CheckCircle2, ExternalLink, Eye, Pencil, Trash2 } from "lucide-react";
import StatusBadge from "../Common/StatusBadge.jsx";

export default function CompaniesTable({
  companies,
  loading,
  total,
  page,
  pageSize,
  onPageChange,
  onView,
  onEdit,
  onVerify,
  onDelete,
  verifyingId,
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="h-12 animate-pulse rounded-lg bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  if (companies.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-sm font-medium text-slate-700">No matching companies found</p>
        <p className="mt-1 text-xs text-slate-500">
          Try clearing your search or filters, or add a new company record.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Type &amp; Stack</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Internship</th>
              <th className="px-4 py-3">Outreach</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {companies.map((company) => (
              <tr key={company.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3.5 align-top">
                  <button
                    type="button"
                    onClick={() => onView(company)}
                    className="font-semibold text-slate-900 hover:text-indigo-600 text-left"
                  >
                    {company.company_name}
                  </button>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    {company.website ? (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                      >
                        {company.website.replace(/^https?:\/\/(www\.)?/, "")}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span>No website</span>
                    )}
                    {company.last_verified && (
                      <span
                        className="inline-flex items-center gap-0.5 text-emerald-700"
                        title={`Verified on ${new Date(company.last_verified).toLocaleDateString()}`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Verified
                      </span>
                    )}
                  </div>
                </td>

                <td className="px-4 py-3.5 align-top text-slate-700">
                  <div>{company.location || <span className="text-slate-400">—</span>}</div>
                  {company.area && <div className="text-xs text-slate-500">{company.area}</div>}
                </td>

                <td className="px-4 py-3.5 align-top">
                  <div className="text-xs font-medium text-slate-700">
                    {company.company_type || <span className="text-slate-400">Unspecified type</span>}
                  </div>
                  <div className="mt-1 max-w-xs truncate text-xs text-slate-500" title={company.technologies || ""}>
                    {company.technologies || "—"}
                  </div>
                </td>

                <td className="px-4 py-3.5 align-top text-xs">
                  {company.contact_email ? (
                    <a
                      href={`mailto:${company.contact_email}`}
                      className="font-medium text-slate-700 hover:text-indigo-600"
                    >
                      {company.contact_email}
                    </a>
                  ) : (
                    <span className="text-slate-400">No email</span>
                  )}
                  {company.source && (
                    <div className="mt-1 text-slate-500">Src: {company.source}</div>
                  )}
                </td>

                <td className="px-4 py-3.5 align-top">
                  <div className="flex flex-col items-start gap-1">
                    <StatusBadge type="internship" value={company.internship_status} />
                    <StatusBadge type="paid" value={company.paid_internship_status} />
                  </div>
                </td>

                <td className="px-4 py-3.5 align-top">
                  <StatusBadge type="outreach" value={company.outreach_status} />
                </td>

                <td className="px-4 py-3.5 align-top text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onView(company)}
                      title="View details"
                      className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onVerify(company)}
                      disabled={verifyingId === company.id}
                      title="Mark verified now"
                      className="rounded-md p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-40"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(company)}
                      title="Edit company"
                      className="rounded-md p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(company)}
                      title="Delete company"
                      className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
          <span>
            Page <strong className="text-slate-900">{page}</strong> of{" "}
            <strong className="text-slate-900">{totalPages}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
