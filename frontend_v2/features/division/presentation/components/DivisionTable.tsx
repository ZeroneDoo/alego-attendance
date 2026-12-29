"use client";

import { Eye, Edit2, Trash2, Network, FileText } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, type TablePage } from "@/components/shared/data-table/data-table";
import { RowActions } from "@/components/shared/data-table/data-table-row-actions";
import { rowId } from "@/components/shared/data-table/table-state";
import type { Division } from "../../data/types/division.type";

interface DivisionTableProps {
    page: TablePage;
    items: Division[];
    onDetail: (item: Division) => void;
    onEdit: (item: Division) => void;
    onDelete: (item: Division) => void;
}

export default function DivisionTable({
    page,
    items,
    onDetail,
    onEdit,
    onDelete,
}: DivisionTableProps) {
    const offset = page.continuous ? 0 : page.pagination.pageIndex * page.pagination.pageSize;
    const columns: ColumnDef<Division>[] = [
        { id: "number", header: "No", cell: ({ row }) => offset + row.index + 1 },
        { accessorKey: "name", header: "Nama Divisi" },
        { accessorKey: "description", header: "Deskripsi", cell: ({ row }) => <div className="max-w-xs truncate text-muted">{row.original.description || "-"}</div> },
        { id: "status", header: "Status", cell: ({ row }) => {
            const active = row.original.is_active;
            return <span className={active ? "badge bg-pale-green text-primary-dark" : "badge bg-muted-surface text-slate-600"}>{active ? "Aktif" : "Nonaktif"}</span>;
        } },
        { id: "actions", header: "Aksi", cell: ({ row: { original: item } }) => <RowActions name={item.name} detail={() => onDetail(item)}
            edit={() => onEdit(item)} secondary={{ run: () => onDelete(item),
                label: "Hapus", icon: Trash2, destructive: true }} /> },
    ];
    return <DataTable {...page} data={items} columns={columns} label="divisi" getRowId={rowId}
        mobile={(item, index) => (
        <div
            className="min-w-0 wrap-anywhere bg-background p-3 rounded-card border border-border flex flex-col gap-2.5 shadow-2xs"
        >
            <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                    <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                        <Network className="w-4 h-4" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-slate-900 text-xs">
                            {item.name}
                        </h3>
                        <span className="text-[10px] text-slate-400 font-mono">
                            No. {index + 1}
                        </span>
                    </div>
                </div>
                <span
                    className={`badge ${item.is_active
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                        : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                >
                    {item.is_active ? "Aktif" : "Nonaktif"}
                </span>
            </div>

            {/* Deskripsi dengan Ikon FileText */}
            <div className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-slate-100 text-[11px] text-slate-600">
                <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                    {item.description || "Tidak ada deskripsi."}
                </span>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1 border-t border-slate-200/60">
                <button
                    onClick={() => onDetail(item)}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                >
                    <Eye className="w-3.5 h-3.5" /> Detail
                </button>
                <button
                    onClick={() => onEdit(item)}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 text-blue-600 bg-blue-50 border border-blue-100 rounded-lg hover:bg-blue-100 cursor-pointer transition-colors"
                >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                    onClick={() => onDelete(item)}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 text-red-600 bg-red-50 border border-red-100 rounded-lg hover:bg-red-100 cursor-pointer transition-colors"
                >
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                </button>
            </div>
        </div>
    )}/>;
}
