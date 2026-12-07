import { getStatusBadgeClasses } from "../../constants/companyOptions.js";

export default function StatusBadge({ type, value }) {
  const display = value || "Unknown";
  const classes = getStatusBadgeClasses(type, display);

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${classes}`}
    >
      {display}
    </span>
  );
}
