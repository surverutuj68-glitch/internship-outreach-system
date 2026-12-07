import { Download, RotateCcw, Search } from "lucide-react";

export default function CompanyFilters({
  filters,
  filterOptions,
  onChange,
  onReset,
  exportUrl,
  totalCount,
}) {
  const hasActiveFilters = Boolean(
    filters.search ||
      filters.location ||
      filters.technology ||
      filters.company_type ||
      filters.outreach_status
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-6">
        <div className="relative xl:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Search companies by name..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        <select
          value={filters.location}
          onChange={(e) => onChange({ location: e.target.value })}
          aria-label="Filter by location"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
        >
          <option value="">All Locations</option>
          {(filterOptions.locations || []).map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
          <option value="Unspecified">Unspecified</option>
        </select>

        <select
          value={filters.technology}
          onChange={(e) => onChange({ technology: e.target.value })}
          aria-label="Filter by technology"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
        >
          <option value="">All Technologies</option>
          {(filterOptions.technologies || []).map((tech) => (
            <option key={tech} value={tech}>
              {tech}
            </option>
          ))}
          <option value="Unspecified">Unspecified</option>
        </select>

        <select
          value={filters.company_type}
          onChange={(e) => onChange({ company_type: e.target.value })}
          aria-label="Filter by company type"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
        >
          <option value="">All Company Types</option>
          {(filterOptions.company_types || []).map((ctype) => (
            <option key={ctype} value={ctype}>
              {ctype}
            </option>
          ))}
          <option value="Unspecified">Unspecified</option>
        </select>

        <select
          value={filters.outreach_status}
          onChange={(e) => onChange({ outreach_status: e.target.value })}
          aria-label="Filter by outreach status"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
        >
          <option value="">All Outreach Statuses</option>
          {(filterOptions.outreach_statuses || []).map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <p className="text-xs text-slate-500">
          Showing <span className="font-semibold text-slate-700">{totalCount}</span>{" "}
          {totalCount === 1 ? "company" : "companies"}
          {hasActiveFilters ? " matching current filters" : ""}
        </p>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
          <a
            href={exportUrl}
            download="companies_export.csv"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export Filtered CSV
          </a>
        </div>
      </div>
    </div>
  );
}
