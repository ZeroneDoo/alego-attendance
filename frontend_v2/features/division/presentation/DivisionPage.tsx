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
    Network,
} from "lucide-react";

import type { CreateDivisionRequest, Division, DivisionStatus } from "../data/types/division.type";

import { useDivisions } from "./hooks/useDivisions";
import { useCreateDivision } from "./hooks/useCreateDivision";
import { useUpdateDivision } from "./hooks/useUpdateDivision";
import { useDeleteDivision } from "./hooks/useDeleteDivision";
import { useDebounce } from "@/features/shared/presentation/hooks/useDebounce";
import DivisionSearch from "./components/DivisionSearch";
import DivisionFilter from "./components/DivisionFilter";
import DivisionTable from "./components/DivisionTable";
import DivisionFormModal from "./components/DivisionFormModal";
import DivisionDetailModal from "./components/DivisionDetailModal";
import DivisionDeleteModal from "./components/DivisionDeleteModal";
import { toast } from "sonner";

export default function DivisionPage() {
    const { fadeUp, press, collapse } = usePatterns();
    // ==========================================
    // UI STATE
    // ==========================================

    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<DivisionStatus>("all");

    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formMode, setFormMode] = useState<"create" | "edit">(
        "create"
    );

    const [selectedDivision, setSelectedDivision] =
        useState<Division | null>(null);

    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);

    const [formError, setFormError] = useState<string | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    // ==========================================
    // SEARCH DEBOUNCE
    // ==========================================

    const debouncedSearch = useDebounce(searchQuery, 350);

    // ==========================================
    // DATA QUERY
    // ==========================================

    const filters = {
        search: debouncedSearch.trim() || undefined,
        status: statusFilter,
    };
    const paging = useTablePages(filters);
    const query = useDivisions({ ...filters, ...paging.params });
    const { data, isLoading, isError, error } = query;

    useEffect(() => {
        if (isError) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Gagal mengambil data Division"
            );
        }
    }, [isError, error]);

    const { items, page, totalCount } = tablePage<Division>(paging, query,
        !!filters.search || statusFilter !== "all");

    // ==========================================
    // MUTATIONS
    // ==========================================

    const createMutation = useCreateDivision();
    const updateMutation = useUpdateDivision();
    const deleteMutation = useDeleteDivision();

    // ==========================================
    // MODAL HANDLERS
    // ==========================================

    const handleOpenCreate = () => {
        setFormError(null);
        setFormMode("create");
        setSelectedDivision(null);
        setIsFormOpen(true);
    };

    const handleOpenEdit = (division: Division) => {
        setFormError(null);
        setFormMode("edit");
        setSelectedDivision(division);
        setIsFormOpen(true);
    };

    const handleOpenDetail = (division: Division) => {
        setSelectedDivision(division);
        setIsDetailOpen(true);
    };

    const handleOpenDelete = (division: Division) => {
        setDeleteError(null);
        setSelectedDivision(division);
        setIsDeleteOpen(true);
    };

    // ==========================================
    // CREATE & UPDATE
    // ==========================================

    const handleFormSubmit = async (data: CreateDivisionRequest) => {
        setFormError(null);

        try {
            if (formMode === "create") {
                const response = await createMutation.mutateAsync(data);
                toast.success(
                    response?.message || "Division berhasil ditambahkan"
                );
            } else if (selectedDivision) {
                if (!selectedDivision) {
                    throw new Error("Data divisi tidak ditemukan.");
                }

                const response = await updateMutation.mutateAsync({
                    id: selectedDivision.id,
                    data: data,
                });

                toast.success(
                    response?.message || "Division berhasil diperbarui"
                );
            }

            setIsFormOpen(false);
            setSelectedDivision(null);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Terjadi kesalahan saat menyimpan Division"
            );
        }
    };

    // ==========================================
    // DELETE
    // ==========================================

    const handleDeleteConfirm = async () => {
        if (!selectedDivision) return;

        setDeleteError(null);

        try {
            const response = await deleteMutation.mutateAsync(selectedDivision.id);

            toast.success(
                response?.message || "Division berhasil dihapus"
            );

            setIsDeleteOpen(false);
            setSelectedDivision(null);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Terjadi kesalahan saat menghapus Division"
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

                        <Breadcrumb icon={Network} group="Data Master" title="Divisi" />

                        <motion.button {...press}
                            onClick={handleOpenCreate}
                            className={primary + " w-full md:w-auto"}
                        >
                            <Plus className="w-4 h-4" />
                            <span>Tambah Divisi</span>
                        </motion.button>

                    </div>

                    {/* SEARCH & FILTER */}
                    <div className="sticky top-0 z-20 bg-white pt-1 pb-1">
                        <div className="flex flex-col gap-2.5 bg-background p-3 rounded-card border border-border">

                            <DivisionSearch
                                searchQuery={searchQuery}
                                onSearchChange={setSearchQuery}
                                isFilterOpen={isFilterOpen}
                                onToggleFilter={() =>
                                    setIsFilterOpen((prev) => !prev)
                                }
                            />

                            {isFilterOpen && (
                                <motion.div {...collapse} className="overflow-hidden">
                                    <DivisionFilter
                                        statusFilter={statusFilter}
                                        onStatusChange={setStatusFilter}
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

                <DivisionTable
                    items={items}
                    page={page}
                    onDetail={handleOpenDetail}
                    onEdit={handleOpenEdit}
                    onDelete={handleOpenDelete}
                />
            </div>

            {/* FORM MODAL */}
            {isFormOpen && (
                <DivisionFormModal
                    key={`${formMode}-${selectedDivision?.id ?? "new"}`}
                    isOpen={isFormOpen}
                    onClose={() => {
                        if (createMutation.isPending || updateMutation.isPending) return;

                        setIsFormOpen(false);
                        setFormError(null);
                    }}
                    onSubmit={handleFormSubmit}
                    initialData={selectedDivision}
                    mode={formMode}
                    isSubmitting={createMutation.isPending || updateMutation.isPending}

                    submitError={formError}
                />
            )}

            {/* DETAIL MODAL */}
            <DivisionDetailModal
                isOpen={isDetailOpen}
                onClose={() => setIsDetailOpen(false)}
                division={selectedDivision}
            />

            {/* DELETE MODAL */}
            <DivisionDeleteModal
                isOpen={isDeleteOpen}
                onClose={() => {
                    if (deleteMutation.isPending) return;

                    setIsDeleteOpen(false);
                    setDeleteError(null);
                }}
                onConfirm={handleDeleteConfirm}
                division={selectedDivision}
                isDeleting={deleteMutation.isPending}
                deleteError={deleteError}
            />

        </div>
    );
}
