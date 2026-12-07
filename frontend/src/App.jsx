import { useCallback, useEffect, useState } from "react";
import {
  createCompany,
  deleteCompany,
  fetchCompanies,
  fetchDashboardStats,
  fetchFilterOptions,
  updateCompany,
  verifyCompany,
} from "./api/companies.js";
import ConfirmDialog from "./components/Common/ConfirmDialog.jsx";
import ToastBanner from "./components/Common/ToastBanner.jsx";
import CompaniesView from "./components/Companies/CompaniesView.jsx";
import CompanyFormModal from "./components/Companies/CompanyFormModal.jsx";
import DashboardView from "./components/Dashboard/DashboardView.jsx";
import CsvImportExportView from "./components/ImportExport/CsvImportExportView.jsx";
import Header from "./components/Layout/Header.jsx";
import Sidebar from "./components/Layout/Sidebar.jsx";

const PAGE_SIZE = 20;

const INITIAL_FILTERS = {
  search: "",
  location: "",
  technology: "",
  company_type: "",
  outreach_status: "",
};

export default function App() {
  const [activeView, setActiveView] = useState("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Dashboard state
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  // Companies state
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [companies, setCompanies] = useState([]);
  const [totalCompanies, setTotalCompanies] = useState(0);
  const [companiesLoading, setCompaniesLoading] = useState(false);
  const [companiesError, setCompaniesError] = useState("");
  const [filterOptions, setFilterOptions] = useState({
    locations: [],
    technologies: [],
    company_types: [],
    outreach_statuses: [],
    internship_statuses: [],
  });

  // Modals & action states
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [verifyingId, setVerifyingId] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const loadDashboard = useCallback(async () => {
    setStatsLoading(true);
    setStatsError("");
    try {
      const data = await fetchDashboardStats();
      setStats(data);
    } catch (err) {
      setStatsError(err.message || "Failed to fetch dashboard statistics.");
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadFilterOptions = useCallback(async () => {
    try {
      const data = await fetchFilterOptions();
      setFilterOptions(data);
    } catch {
      // Keep existing options if transient failure occurs.
    }
  }, []);

  const loadCompanies = useCallback(async () => {
    setCompaniesLoading(true);
    setCompaniesError("");
    try {
      const data = await fetchCompanies({
        search: debouncedSearch,
        location: filters.location,
        technology: filters.technology,
        company_type: filters.company_type,
        outreach_status: filters.outreach_status,
        skip: (page - 1) * PAGE_SIZE,
        limit: PAGE_SIZE,
      });
      setCompanies(data.items);
      setTotalCompanies(data.total);
    } catch (err) {
      setCompaniesError(err.message || "Failed to fetch companies.");
    } finally {
      setCompaniesLoading(false);
    }
  }, [
    debouncedSearch,
    filters.location,
    filters.technology,
    filters.company_type,
    filters.outreach_status,
    page,
  ]);

  useEffect(() => {
    loadDashboard();
    loadFilterOptions();
  }, [loadDashboard, loadFilterOptions]);

  useEffect(() => {
    loadCompanies();
  }, [loadCompanies]);

  const refreshAllData = useCallback(async () => {
    await Promise.all([loadDashboard(), loadFilterOptions(), loadCompanies()]);
  }, [loadDashboard, loadFilterOptions, loadCompanies]);

  const handleFiltersChange = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setDebouncedSearch("");
    setPage(1);
  };

  const handleNavigateWithFilter = (patch) => {
    setFilters({ ...INITIAL_FILTERS, ...patch });
    setDebouncedSearch("");
    setPage(1);
    setActiveView("companies");
  };

  const handleOpenAddModal = () => {
    setEditingCompany(null);
    setFormError("");
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (company) => {
    setEditingCompany(company);
    setFormError("");
    setFormModalOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    setFormSubmitting(true);
    setFormError("");
    try {
      if (editingCompany) {
        const updated = await updateCompany(editingCompany.id, payload);
        showToast("success", `Updated "${updated.company_name}".`);
        if (selectedCompany?.id === updated.id) {
          setSelectedCompany(updated);
        }
      } else {
        const created = await createCompany(payload);
        showToast("success", `Added "${created.company_name}" to database.`);
      }
      setFormModalOpen(false);
      await refreshAllData();
    } catch (err) {
      setFormError(err.message || "Unable to save company.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleVerifyCompany = async (company) => {
    setVerifyingId(company.id);
    try {
      const updated = await verifyCompany(company.id);
      if (selectedCompany?.id === updated.id) {
        setSelectedCompany(updated);
      }
      showToast("success", `Marked "${updated.company_name}" as verified.`);
      await refreshAllData();
    } catch (err) {
      showToast("error", err.message || "Unable to verify company.");
    } finally {
      setVerifyingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCompany(deleteTarget.id);
      showToast("success", `Deleted "${deleteTarget.company_name}".`);
      if (selectedCompany?.id === deleteTarget.id) {
        setSelectedCompany(null);
      }
      setDeleteTarget(null);
      await refreshAllData();
    } catch (err) {
      showToast("error", err.message || "Unable to delete company.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        mobileOpen={mobileNavOpen}
        onToggleMobile={setMobileNavOpen}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header activeView={activeView} onAddCompany={handleOpenAddModal} />

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 p-4 sm:p-6">
          <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

          {activeView === "dashboard" && (
            <DashboardView
              stats={stats}
              loading={statsLoading}
              error={statsError}
              onRetry={loadDashboard}
              onNavigateCompaniesWithFilter={handleNavigateWithFilter}
              onNavigateCsv={() => setActiveView("csv")}
              onAddCompany={handleOpenAddModal}
            />
          )}

          {activeView === "companies" && (
            <CompaniesView
              companies={companies}
              total={totalCompanies}
              page={page}
              pageSize={PAGE_SIZE}
              loading={companiesLoading}
              error={companiesError}
              filters={filters}
              filterOptions={filterOptions}
              selectedCompany={selectedCompany}
              verifyingId={verifyingId}
              onFiltersChange={handleFiltersChange}
              onResetFilters={handleResetFilters}
              onPageChange={setPage}
              onRetry={loadCompanies}
              onViewCompany={setSelectedCompany}
              onCloseDetail={() => setSelectedCompany(null)}
              onEditCompany={handleOpenEditModal}
              onVerifyCompany={handleVerifyCompany}
              onRequestDelete={setDeleteTarget}
            />
          )}

          {activeView === "csv" && (
            <CsvImportExportView
              activeFilters={filters}
              onImportSuccess={async (msg) => {
                showToast("success", msg);
                await refreshAllData();
              }}
              onError={(msg) => showToast("error", msg)}
            />
          )}
        </main>
      </div>

      <CompanyFormModal
        open={formModalOpen}
        initialCompany={editingCompany}
        submitting={formSubmitting}
        serverError={formError}
        onSubmit={handleFormSubmit}
        onClose={() => setFormModalOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Company"
        message={
          deleteTarget
            ? `Are you sure you want to permanently remove "${deleteTarget.company_name}" from the database?`
            : ""
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
