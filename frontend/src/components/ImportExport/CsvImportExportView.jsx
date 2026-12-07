import { useState } from "react";
import { AlertCircle, CheckCircle2, CopyX, Download, FileSpreadsheet, Upload } from "lucide-react";
import { getCsvTemplateUrl, getExportCsvUrl, importCompaniesCsv } from "../../api/companies.js";

export default function CsvImportExportView({ activeFilters, onImportSuccess, onError }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [report, setReport] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
  };

  const handleImport = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      onError("Please choose a CSV file to import.");
      return;
    }
    setUploading(true);
    try {
      const result = await importCompaniesCsv(selectedFile);
      setReport(result);
      onImportSuccess(
        `CSV processed: ${result.imported_count} imported, ${result.duplicate_count} duplicates skipped, ${result.error_count} validation errors.`
      );
    } catch (err) {
      onError(err.message || "Failed to import CSV file.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Import Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Import Companies from CSV</h2>
              <p className="mt-1 text-xs text-slate-500">
                Validates fields and skips duplicates using normalized company names and website domains.
              </p>
            </div>
            <a
              href={getCsvTemplateUrl()}
              download="companies_import_template.csv"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              Download Template
            </a>
          </div>

          <form onSubmit={handleImport} className="mt-5 space-y-4">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center hover:border-indigo-400 hover:bg-indigo-50/30">
              <FileSpreadsheet className="h-8 w-8 text-indigo-500" />
              <span className="mt-2 text-sm font-medium text-slate-800">
                {selectedFile ? selectedFile.name : "Select a .csv file to upload"}
              </span>
              <span className="mt-1 text-xs text-slate-500">
                UTF-8 CSV with at least a <code className="font-mono">company_name</code> column
              </span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            <button
              type="submit"
              disabled={!selectedFile || uploading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              {uploading ? "Importing & Validating..." : "Import CSV"}
            </button>
          </form>
        </div>

        {/* Export Card */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Export Company Records</h2>
            <p className="mt-1 text-xs text-slate-500">
              Download your full company database or only records matching your current Companies filters.
            </p>

            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">Supported CSV Columns</p>
              <p className="mt-1 leading-relaxed">
                company_name, website, location, area, company_type, technologies, careers_page,
                contact_email, linkedin_url, internship_status, paid_internship_status, relevant_roles,
                source, last_verified, outreach_status, notes
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <a
              href={getExportCsvUrl(activeFilters)}
              download="companies_filtered_export.csv"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-indigo-600 bg-indigo-50 px-4 py-2.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
            >
              <Download className="h-4 w-4" />
              Export Filtered CSV
            </a>
            <a
              href={getExportCsvUrl({})}
              download="companies_all_export.csv"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-4 w-4" />
              Export All Records
            </a>
          </div>
        </div>
      </div>

      {/* Import Report */}
      {report && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">Import Summary</h3>
            <span className="text-xs text-slate-500">Total rows processed: {report.total_rows}</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <div>
                <p className="text-xs font-medium text-emerald-700">Imported</p>
                <p className="text-lg font-semibold text-emerald-900">{report.imported_count}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3.5">
              <CopyX className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-xs font-medium text-amber-700">Duplicates Skipped</p>
                <p className="text-lg font-semibold text-amber-900">{report.duplicate_count}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3.5">
              <AlertCircle className="h-5 w-5 text-rose-600" />
              <div>
                <p className="text-xs font-medium text-rose-700">Validation Errors</p>
                <p className="text-lg font-semibold text-rose-900">{report.error_count}</p>
              </div>
            </div>
          </div>

          {report.duplicates.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold text-slate-800">Duplicate Rows Skipped</h4>
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50 font-semibold text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Row #</th>
                      <th className="px-3 py-2">Company Name</th>
                      <th className="px-3 py-2">Website</th>
                      <th className="px-3 py-2">Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {report.duplicates.map((dup) => (
                      <tr key={`${dup.row_number}-${dup.company_name}`}>
                        <td className="px-3 py-2 font-mono">{dup.row_number}</td>
                        <td className="px-3 py-2 font-medium text-slate-800">{dup.company_name}</td>
                        <td className="px-3 py-2 text-slate-600">{dup.website || "—"}</td>
                        <td className="px-3 py-2 text-amber-800">{dup.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {report.errors.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold text-slate-800">Validation Errors</h4>
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50 font-semibold text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Row #</th>
                      <th className="px-3 py-2">Company Name</th>
                      <th className="px-3 py-2">Error</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {report.errors.map((err) => (
                      <tr key={`${err.row_number}-${err.error}`}>
                        <td className="px-3 py-2 font-mono">{err.row_number}</td>
                        <td className="px-3 py-2 font-medium text-slate-800">{err.company_name || "—"}</td>
                        <td className="px-3 py-2 text-rose-700">{err.error}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
