export default function BreakdownCard({
  title,
  subtitle,
  items = [],
  total = 0,
  emptyText = "No records yet.",
  onSelectLabel,
}) {
  const maxCount = items.reduce((max, item) => Math.max(max, item.count), 0) || 1;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500">
          {emptyText}
        </div>
      ) : (
        <ul className="space-y-3">
          {items.slice(0, 12).map((item) => {
            const widthPct = Math.max(6, Math.round((item.count / maxCount) * 100));
            const sharePct = total > 0 ? Math.round((item.count / total) * 100) : 0;
            return (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => onSelectLabel?.(item.label)}
                  className="group w-full text-left"
                  title={onSelectLabel ? `View companies in ${item.label}` : undefined}
                >
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700 group-hover:text-indigo-600">
                      {item.label}
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {item.count} ({sharePct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-500 group-hover:bg-indigo-600"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
