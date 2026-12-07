export const INTERNSHIP_STATUS_OPTIONS = [
  "Unknown",
  "Open",
  "Closed",
  "Seasonal",
  "Not Offered",
];

export const PAID_INTERNSHIP_STATUS_OPTIONS = [
  "Unknown",
  "Paid",
  "Unpaid",
  "Stipend Available",
];

export const OUTREACH_STATUS_OPTIONS = [
  "Not Contacted",
  "Drafted",
  "Contacted",
  "Follow-up Scheduled",
  "Replied",
  "Interviewing",
  "Rejected",
  "Closed",
];

export const COMPANY_TYPE_SUGGESTIONS = [
  "Product",
  "Startup",
  "SaaS",
  "Service",
  "MNC",
  "Agency",
  "Research Lab",
  "FinTech",
  "AI / ML",
];

export const EMPTY_COMPANY_FORM = {
  company_name: "",
  website: "",
  location: "",
  area: "",
  company_type: "",
  technologies: "",
  careers_page: "",
  contact_email: "",
  linkedin_url: "",
  internship_status: "Unknown",
  paid_internship_status: "Unknown",
  relevant_roles: "",
  source: "",
  outreach_status: "Not Contacted",
  notes: "",
};

export function getStatusBadgeClasses(type, value) {
  if (type === "outreach") {
    switch (value) {
      case "Not Contacted":
        return "bg-slate-100 text-slate-700 border-slate-200";
      case "Drafted":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Contacted":
      case "Follow-up Scheduled":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Replied":
      case "Interviewing":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Rejected":
      case "Closed":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  }

  if (type === "internship") {
    switch (value) {
      case "Open":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Seasonal":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "Closed":
      case "Not Offered":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  }

  if (type === "paid") {
    switch (value) {
      case "Paid":
      case "Stipend Available":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Unpaid":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  }

  return "bg-slate-100 text-slate-700 border-slate-200";
}
