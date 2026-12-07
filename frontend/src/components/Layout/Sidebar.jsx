import { Building2, FileSpreadsheet, LayoutDashboard, Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "companies", label: "Companies", icon: Building2 },
  { id: "csv", label: "CSV Import / Export", icon: FileSpreadsheet },
];

export default function Sidebar({ activeView, onNavigate, mobileOpen, onToggleMobile }) {
  const navList = (
    <nav className="flex-1 space-y-1 px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onNavigate(item.id);
              if (mobileOpen) onToggleMobile(false);
            }}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
              isActive
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
            IO
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 leading-tight">Internship Outreach</p>
            <p className="text-xs text-slate-500">Phase 1 · Company DB</p>
          </div>
        </div>
        {navList}
        <div className="border-t border-slate-200 p-4 text-xs text-slate-500">
          <p className="font-medium text-slate-700">Data Integrity Mode</p>
          <p className="mt-1 leading-relaxed">
            Missing fields remain NULL or Unknown. Verify paid status before marking.
          </p>
        </div>
      </aside>

      {/* Mobile header bar */}
      <div className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-xs font-bold text-white">
            IO
          </div>
          <span className="text-sm font-semibold text-slate-900">Internship Outreach</span>
        </div>
        <button
          type="button"
          onClick={() => onToggleMobile(!mobileOpen)}
          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-b border-slate-200 bg-white lg:hidden">
          {navList}
        </div>
      )}
    </>
  );
}
