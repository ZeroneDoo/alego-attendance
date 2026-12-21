"use client";

import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import { primary } from "@/components/ui/Button";

import { Skeleton, TableSkeleton } from "@/components/ui/Skeleton";
import {
    useState,
    useRef,
    useEffect
} from "react";

import {
    Plus,
    Loader2,
    ChevronRight,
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

    const {
        data,
        isPending,
        isLoading,
        isError,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isFetchNextPageError,
    } = useEmployees({
        search: debouncedSearch.trim() || undefined,
        archived: archived ? 1 : 0,
        status: statusFilter,
        role: roleFilter,
        division_id: divisionFilter,
        per_page: 10,
    });
    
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

    // Gabungkan seluruh halaman yang sudah dimuat.
    const items: Employee[] =
        data?.pages.flatMap(
            (page) => page.data.data
        ) ?? [];

    // Total hasil pencarian/filter dari Laravel.
    const totalCount =
        data?.pages[0]?.data.total ?? 0;

    // ==========================================
    // MUTATIONS
    // ==========================================

    const createMutation = useCreateEmployee();
    const updateMutation = useUpdateEmployee();
    const archiveMutation = useArchiveEmployee();

    // ==========================================
    // INFINITE SCROLL
    // ==========================================

    const observer = useRef<IntersectionObserver | null>(null);

    const [lastElement, setLastElement] =
        useState<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!lastElement || !hasNextPage || isFetchingNextPage) {
            return;
        }

        observer.current?.disconnect();

        observer.current = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    fetchNextPage();
                }
            },
            {
                rootMargin: "150px",
            }
        );

        observer.current.observe(lastElement);

        return () => {
            observer.current?.disconnect();
        };
    }, [
        lastElement,
        hasNextPage,
        isFetchingNextPage,
        fetchNextPage,
    ]);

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

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3 md:mb-6">

                        <div>
                            <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                                <span>Data Master</span>
                                <ChevronRight className="w-3 h-3" />
                                <span className="font-medium text-slate-800">
                                    Daftar Employee
                                </span>
                            </nav>

                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-pale-green text-primary-dark rounded-control">
                                    <Users className="size-5" />
                                </div>

                                <div>
                                    <h1 className="page-title">
                                        Employees
                                    </h1>

                                    <p className="text-xs md:text-sm text-muted mt-0.5">
                                        Manage your company employees and their structure.
                                    </p>
                                </div>
                            </div>
                        </div>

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

                {/* ERROR QUERY */}
                {isError && (
                    <div className="p-6 text-center text-sm text-red-600">
                        Gagal mengambil data employee: {error.message}
                    </div>
                )}

                {/* INITIAL LOADING */}
                {isPending && !isLoading && <p role="status">Periksa koneksi Anda.</p>}
                {isLoading && <TableSkeleton label="Memuat data employee..." columns={5} />}

                {/* TABLE */}
                {!isPending && !isError && (
                    <>
                        <EmployeeTable
                            items={items}
                            onDetail={handleOpenDetail}
                            onEdit={handleOpenEdit}
                            onArchive={handleOpenArchive}
                        />

                        {/* EMPTY STATE */}
                        {items.length === 0 && (
                            <div className="py-12 text-center text-sm text-muted">
                                Tidak ada data employee yang ditemukan.
                            </div>
                        )}
                    </>
                )}

                {/* INFINITE SCROLL */}
                {!isPending && !isError && (
                    <div
                        ref={setLastElement}
                        className="py-5 flex flex-col items-center justify-center text-muted text-xs gap-2 border-t border-border bg-white"
                    >
                        {isFetchingNextPage && (
                            <div className="flex items-center gap-2 text-emerald-600 font-medium">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Memuat data employee lainnya...</span>
                            </div>
                        )}

                        {isFetchNextPageError && (
                            <button
                                onClick={fetchNextPage}
                                className="text-red-600 hover:underline"
                            >
                                Gagal memuat. Klik untuk mencoba lagi.
                            </button>
                        )}

                        {!hasNextPage && items.length > 0 && (
                            <span>
                                Semua data employee telah ditampilkan.
                            </span>
                        )}
                    </div>
                )}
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
