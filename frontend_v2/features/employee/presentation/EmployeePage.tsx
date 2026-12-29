"use client";

import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { primary } from "@/components/ui/button";

import { useTablePages, tablePage } from "@/components/shared/data-table/use-table-pages";
import { Skeleton } from "@/components/ui/Skeleton";
import {
    useState,
    useEffect
} from "react";

import {
    Plus,
    Users,
} from "lucide-react";

import type { CreateEmployeeRequest, Employee, EmployeeRole, EmployeeStatus } from "../data/types/employee.type";

import { useEmployees } from "./hooks/useEmployees";
import { useCreateEmployee } from "./hooks/useCreateEmployee";
import { useUpdateEmployee } from "./hooks/useUpdateEmployee";
import { useArchiveEmployee } from "./hooks/useArchiveEmployee";
import { useDebounce } from "@/features/shared/presentation/hooks/useDebounce";
import EmployeeSearch from "./components/EmployeeSearch";
import EmployeeFilter from "./components/EmployeeFilter";
import EmployeeTable from "./components/EmployeeTable";
import EmployeeFormModal from "./components/EmployeeFormModal";
import EmployeeDetailModal from "./components/EmployeeDetailModal";
import EmployeeArchiveModal from "./components/EmployeeArchiveModal";
import { toast } from "sonner";
import { useDivisions } from "@/features/division/presentation/hooks/useDivisions";

export default function EmployeePage() {
    const { fadeUp, press, collapse } = usePatterns();
    // ==========================================
    // UI STATE
    // ==========================================

    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<EmployeeStatus>("all");
    const [roleFilter, setRoleFilter] = useState<EmployeeRole>("all");
    const [divisionFilter, setDivisionFilter] = useState<string>("all");

    const [archived, setArchived] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formMode, setFormMode] = useState<"create" | "edit">(
        "create"
    );

    const [selectedEmployee, setSelectedEmployee] =
        useState<Employee | null>(null);

    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [isArchiveOpen, setIsArchiveOpen] = useState(false);

    const [formError, setFormError] = useState<string | null>(null);
    const [archiveError, setArchiveError] = useState<string | null>(null);

    // ==========================================
    // SEARCH DEBOUNCE
    // ==========================================

    const debouncedSearch = useDebounce(searchQuery, 350);

    // ==========================================
    // DATA QUERY
    // ==========================================

    const filters = {
        search: debouncedSearch.trim() || undefined,
        archived: archived ? 1 : 0,
        status: statusFilter,
        role: roleFilter,
        division_id: divisionFilter,
    };
    const paging = useTablePages(filters);
    const query = useEmployees({ ...filters, ...paging.params });
    const { data, isLoading, isError, error } = query;
    
    const {
        data: divisionResponse,
        hasNextPage: moreDivisions,
        fetchNextPage: loadDivisions,
        // isLoading: isDivisionsLoading,
        // isError: isDivisionsError,
    } = useDivisions({});

    const divisions = divisionResponse?.pages.flatMap(
        (page) => page.data.data
    ) ?? [];

    useEffect(() => {
        if (isError) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Gagal mengambil data Employee"
            );
        }
    }, [isError, error]);

    const { items, page, totalCount } = tablePage<Employee>(paging, query,
        !!filters.search || archived || statusFilter !== "all" || roleFilter !== "all" || divisionFilter !== "all");

    // ==========================================
    // MUTATIONS
    // ==========================================

    const createMutation = useCreateEmployee();
    const updateMutation = useUpdateEmployee();
    const archiveMutation = useArchiveEmployee();

    // ==========================================
    // MODAL HANDLERS
    // ==========================================

    const handleOpenCreate = () => {
        setFormError(null);
        setFormMode("create");
        setSelectedEmployee(null);
        setIsFormOpen(true);
    };

    const handleOpenEdit = (employee: Employee) => {
        setFormError(null);
        setFormMode("edit");
        setSelectedEmployee(employee);
        setIsFormOpen(true);
    };

    const handleOpenDetail = (employee: Employee) => {
        setSelectedEmployee(employee);
        setIsDetailOpen(true);
    };

    const handleOpenArchive = (employee: Employee) => {
        setArchiveError(null);
        setSelectedEmployee(employee);
        setIsArchiveOpen(true);
    };

    // ==========================================
    // CREATE & UPDATE
    // ==========================================

    const handleFormSubmit = async (data: CreateEmployeeRequest) => {
        setFormError(null);

        try {
            if (formMode === "create") {
                const response = await createMutation.mutateAsync(data);
                toast.success(
                    response?.message || "Employee berhasil ditambahkan"
                );
            } else if (selectedEmployee) {
                if (!selectedEmployee) {
                    throw new Error("Data employee tidak ditemukan.");
                }

                const response = await updateMutation.mutateAsync({
                    id: selectedEmployee.id,
                    data: data,
                });

                toast.success(
                    response?.message || "Employee berhasil diperbarui"
                );
            }

            setIsFormOpen(false);
            setSelectedEmployee(null);
        } catch (error) {
            setFormError(error instanceof Error ? error.message : "Periksa data karyawan.");
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Terjadi kesalahan saat menyimpan Employee"
            );
        }
    };

    // ==========================================
    // ArchivE
    // ==========================================

    const handleArchiveConfirm = async () => {
        if (!selectedEmployee) return;

        setArchiveError(null);

        try {
            const response = await archiveMutation.mutateAsync({id:selectedEmployee.id,restore:!!selectedEmployee.archived_at});

            toast.success(
                response?.message || "Status profil tersimpan"
            );

            setIsArchiveOpen(false);
            setSelectedEmployee(null);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Terjadi kesalahan saat memperbarui profil"
            );
        }
    };

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div className="min-w-0">
            <div className="panel overflow-hidden flex flex-col">

                {/* HEADER */}
                <motion.div {...fadeUp} className="p-3 md:p-panel border-b border-border bg-card">

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">

                        <Breadcrumb icon={Users} group="Data Master" title="Karyawan" />

                        <motion.button {...press}
                            onClick={handleOpenCreate}
                            className={primary + " w-full md:w-auto"}
                        >
                            <Plus className="w-4 h-4" />
                            <span>Tambah Karyawan</span>
                        </motion.button>

                    </div>

                    {/* SEARCH & FILTER */}
                    <div className="sticky top-0 z-20 bg-white pt-1 pb-1">
                        <div className="flex flex-col gap-2.5 bg-background p-3 rounded-card border border-border">

                            <EmployeeSearch
                                searchQuery={searchQuery}
                                onSearchChange={setSearchQuery}
                                isFilterOpen={isFilterOpen}
                                onToggleFilter={() =>
                                    setIsFilterOpen((prev) => !prev)
                                }
                            />

                            {isFilterOpen && (
                                <motion.div {...collapse} className="overflow-hidden">
                                    <label className="flex items-center gap-2 py-2 text-sm"><input type="checkbox" checked={archived} onChange={e=>setArchived(e.target.checked)}/>Tampilkan arsip saja</label>
                                    <EmployeeFilter
                                        statusFilter={statusFilter}
                                        onStatusChange={setStatusFilter}
                                        onRoleChange={setRoleFilter}
                                        roleFilter={roleFilter}
                                        divisionFilter={divisionFilter}
                                        onDivisionChange={setDivisionFilter}
                                        divisions={divisions}
                                        filteredCount={data ? items.length : undefined}
                                        totalCount={data ? totalCount : undefined}
                                    />
                                </motion.div>
                            )}

                            {!isFilterOpen && isLoading && <Skeleton className="h-4 w-36" />}
                            {!isFilterOpen && data && (
                                <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 px-0.5 text-[11px] md:text-xs">
                                    <span className="text-slate-500 font-medium">
                                        Menampilkan{" "}
                                        <span className="font-semibold text-slate-700">
                                            {items.length}
                                        </span>{" "}
                                        dari{" "}
                                        <span className="font-semibold text-slate-700">
                                            {totalCount}
                                        </span>{" "}
                                        data
                                    </span>
                                </div>
                            )}

                        </div>
                    </div>
                </motion.div>

                {/* ERROR MUTATION */}
                {/* {mutationError && (
                    <div className="mx-3 mt-3 md:mx-6 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                        {mutationError.message}
                    </div>
                )} */}

                <EmployeeTable
                    items={items}
                    page={page}
                    onDetail={handleOpenDetail}
                    onEdit={handleOpenEdit}
                    onArchive={handleOpenArchive}
                />
            </div>

            {/* FORM MODAL */}
            {isFormOpen && (
                <EmployeeFormModal
                    key={`${formMode}-${selectedEmployee?.id ?? "new"}`}
                    isOpen={isFormOpen}
                    onClose={() => {
                        if (createMutation.isPending || updateMutation.isPending) return;

                        setIsFormOpen(false);
                        setFormError(null);
                    }}
                    onSubmit={handleFormSubmit}
                    loadDivisions={moreDivisions?()=>void loadDivisions():undefined}
                    initialData={selectedEmployee}
                    divisions={divisions}
                    mode={formMode}
                    isSubmitting={createMutation.isPending || updateMutation.isPending}

                    submitError={formError}
                />
            )}

            {/* DETAIL MODAL */}
            <EmployeeDetailModal
                isOpen={isDetailOpen}
                onClose={() => setIsDetailOpen(false)}
                employee={selectedEmployee}
            />

            {/* ArchivE MODAL */}
            <EmployeeArchiveModal
                isOpen={isArchiveOpen}
                onClose={() => {
                    if (archiveMutation.isPending) return;

                    setIsArchiveOpen(false);
                    setArchiveError(null);
                }}
                onConfirm={handleArchiveConfirm}
                employee={selectedEmployee}
                isArchiving={archiveMutation.isPending}
                archiveError={archiveError}
            />

        </div>
    );
}
