import { getExportCsvUrl } from "../../api/companies.js";
import CompaniesTable from "./CompaniesTable.jsx";
import CompanyDetailModal from "./CompanyDetailModal.jsx";
import CompanyFilters from "./CompanyFilters.jsx";

export default function CompaniesView({
  companies,
  total,
  page,
  pageSize,
  loading,
  error,
  filters,
  filterOptions,
  selectedCompany,
  verifyingId,
  onFiltersChange,
  onResetFilters,
  onPageChange,
  onRetry,
  onViewCompany,
  onCloseDetail,
  onEditCompany,
  onVerifyCompany,
  onRequestDelete,
}) {
  const exportUrl = getExportCsvUrl(filters);

  return (
    <div className="space-y-4">
      <CompanyFilters
        filters={filters}
        filterOptions={filterOptions}
        onChange={onFiltersChange}
        onReset={onResetFilters}
        exportUrl={exportUrl}
        totalCount={total}
      />

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          <p className="font-semibold">Failed to load companies</p>
          <p className="mt-1">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      ) : (
        <CompaniesTable
          companies={companies}
          loading={loading}
          total={total}
          page={page}
          pageSize={pageSize}
          onPageChange={onPageChange}
          onView={onViewCompany}
          onEdit={onEditCompany}
          onVerify={onVerifyCompany}
          onDelete={onRequestDelete}
          verifyingId={verifyingId}
        />
      )}

      <CompanyDetailModal
        company={selectedCompany}
        onClose={onCloseDetail}
        onEdit={(comp) => {
          onCloseDetail();
          onEditCompany(comp);
        }}
        onVerify={onVerifyCompany}
        onDelete={(comp) => {
          onCloseDetail();
          onRequestDelete(comp);
        }}
        verifying={selectedCompany ? verifyingId === selectedCompany.id : false}
      />
    </div>
  );
}
