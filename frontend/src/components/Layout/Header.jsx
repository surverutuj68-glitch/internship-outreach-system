import { Plus } from "lucide-react";

const VIEW_META = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Overview of target companies, outreach readiness, and coverage.",
  },
  companies: {
    title: "Company Database",
    subtitle: "Search, filter, verify, and manage internship target companies.",
  },
  csv: {
    title: "CSV Import & Export",
    subtitle: "Bulk import validated records with deduplication or export filtered views.",
  },
};

export default function Header({ activeView, onAddCompany }) {
  const meta = VIEW_META[activeView] || VIEW_META.dashboard;

  return (
    <header className="flex flex-col gap-3 border-b border-slate-200 bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">{meta.title}</h1>
        <p className="mt-0.5 text-sm text-slate-500">{meta.subtitle}</p>
      </div>
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onAddCompany}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Company
        </button>
      </div>
    </header>
  );
}
