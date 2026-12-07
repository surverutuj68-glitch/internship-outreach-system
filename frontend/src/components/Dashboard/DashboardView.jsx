import { Building2, CheckCircle2, Mail, Send, Upload } from "lucide-react";
import BreakdownCard from "./BreakdownCard.jsx";
import StatCard from "./StatCard.jsx";

export default function DashboardView({
  stats,
  loading,
  error,
  onRetry,
  onNavigateCompaniesWithFilter,
  onNavigateCsv,
  onAddCompany,
}) {
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-5" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white p-5" />
          <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white p-5" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        <p className="font-semibold">Unable to load dashboard statistics</p>
        <p className="mt-1">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const data = stats || {
    total_companies: 0,
    with_contact_email: 0,
    not_yet_contacted: 0,
    verified_companies: 0,
    by_location: [],
    by_technology: [],
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Companies"
          value={data.total_companies}
          subtitle="Tracked in local SQLite database"
          icon={Building2}
          accent="indigo"
        />
        <StatCard
          title="With Contact Email"
          value={data.with_contact_email}
          subtitle="Publicly available contact email"
          icon={Mail}
          accent="emerald"
        />
        <StatCard
          title="Not Yet Contacted"
          value={data.not_yet_contacted}
          subtitle="Ready for initial outreach"
          icon={Send}
          accent="amber"
        />
        <StatCard
          title="Verified Records"
          value={data.verified_companies}
          subtitle="Manually checked and stamped"
          icon={CheckCircle2}
          accent="slate"
        />
      </div>

      {data.total_companies === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <h2 className="text-base font-semibold text-slate-900">Your company database is empty</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Add companies manually with verified details or import an existing CSV spreadsheet to get started.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onAddCompany}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Add First Company
            </button>
            <button
              type="button"
              onClick={onNavigateCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Upload className="h-4 w-4" />
              Import CSV
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <BreakdownCard
          title="Companies by Location"
          subtitle="Click a location to filter the company list"
          items={data.by_location}
          total={data.total_companies}
          emptyText="No location data available yet."
          onSelectLabel={(label) => onNavigateCompaniesWithFilter({ location: label })}
        />
        <BreakdownCard
          title="Companies by Technology Category"
          subtitle="Click a technology to filter matching companies"
          items={data.by_technology}
          total={data.total_companies}
          emptyText="No technology categories recorded yet."
          onSelectLabel={(label) => onNavigateCompaniesWithFilter({ technology: label })}
        />
      </div>
    </div>
  );
}
