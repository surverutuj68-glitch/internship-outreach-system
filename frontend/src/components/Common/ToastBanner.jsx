import { AlertCircle, CheckCircle2, X } from "lucide-react";

export default function ToastBanner({ toast, onDismiss }) {
  if (!toast) return null;

  const isError = toast.type === "error";
  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm shadow-sm ${
        isError
          ? "border-rose-200 bg-rose-50 text-rose-800"
          : "border-emerald-200 bg-emerald-50 text-emerald-800"
      }`}
    >
      <div className="flex items-start gap-2.5">
        {isError ? (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
        )}
        <p className="font-medium leading-5">{toast.message}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="rounded p-0.5 text-current/70 hover:bg-black/5 hover:text-current"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
