"use client";

import { Eye, Edit2, Archive, ArchiveRestore, Mail, Building2, Briefcase } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, type TablePage } from "@/components/shared/data-table/data-table";
import { RowActions } from "@/components/shared/data-table/data-table-row-actions";
import { rowId } from "@/components/shared/data-table/table-state";
import type { Employee } from "../../data/types/employee.type";

import Image from "next/image";
import { crmAvatar, avatarInitials, rememberBrokenAvatar } from "../../data/avatar";

function Avatar({ item }: { item: Employee }) {
    const url = crmAvatar(item.avatar);
    return <span aria-hidden className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-pale-green text-xs font-semibold text-primary-dark">
        {avatarInitials(item.user.name || "U")}
        {url && <Image unoptimized key={url} src={url} alt="" width={36} height={36} className="absolute inset-0 size-full object-cover"
            onError={event => { event.currentTarget.hidden = true; rememberBrokenAvatar(url); }} />}
    </span>;
}

interface EmployeeTableProps {
    page: TablePage;
    items: Employee[];
    onDetail: (item: Employee) => void;
    onEdit: (item: Employee) => void;
    onArchive: (item: Employee) => void;
}

export default function EmployeeTable({
    page,
    items,
    onDetail,
    onEdit,
    onArchive,
}: EmployeeTableProps) {
    // Fungsi pembantu untuk menentukan warna badge berdasarkan role
    const getRoleBadgeStyle = (role: string) => {
        switch (role?.toLowerCase()) {
            case "admin":
                return "bg-amber-50 text-amber-700 border-amber-200/60"; // Kuning / Amber
            case "employee":
                return "bg-blue-50 text-blue-700 border-blue-200/60";     // Biru
            default:
                return "bg-rose-50 text-rose-700 border-rose-200/60";     // Merah (untuk role lain)
        }
    };

    const offset = page.continuous ? 0 : page.pagination.pageIndex * page.pagination.pageSize;
    const columns: ColumnDef<Employee>[] = [
        { id: "number", header: "No", cell: ({ row }) => offset + row.index + 1 },
        { id: "employee", header: "Karyawan & Akun", cell: ({ row: { original: item } }) => <div className="flex items-center gap-3">
            <Avatar item={item} /><div><strong className="font-semibold">{item.user.name || "-"}</strong>
            <div className="text-xs text-muted">{item.employee_code} · {item.user.email}</div></div></div> },
        { id: "division", header: "Divisi & Posisi", cell: ({ row: { original: item } }) => <div>{item.division?.name ?? "-"}<div className="text-xs text-muted">{item.position || "-"}</div></div> },
        { id: "role", header: "Role", cell: ({ row: { original: { user } } }) => <span className={"badge capitalize "+getRoleBadgeStyle(user.role)}>{user.role}</span> },
        { id: "status", header: "Status", cell: ({ row }) => {
            const active = row.original.user.is_active;
            return <span className={active ? "badge bg-pale-green text-primary-dark" : "badge bg-muted-surface text-slate-600"}>{active ? "Aktif" : "Nonaktif"}</span>;
        } },
        { id: "actions", header: "Aksi", cell: ({ row: { original: item } }) => <RowActions name={item.user.name} detail={() => onDetail(item)}
            edit={item.archived_at ? undefined : () => onEdit(item)} secondary={{ run: () => onArchive(item),
                label: item.archived_at ? "Pulihkan" : "Arsipkan", icon: item.archived_at ? ArchiveRestore : Archive, destructive: !item.archived_at }} /> },
    ];
    return <DataTable {...page} data={items} columns={columns} label="karyawan" getRowId={rowId}
        mobile={(item) => (
        <div
            className="min-w-0 wrap-anywhere bg-background p-3 rounded-card border border-border flex flex-col gap-2.5 shadow-2xs"
        >
            {/* Header Card: Avatar, Nama, Kode & Status */}
            <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar item={item} />
                    <div>
                        <h3 className="font-semibold text-slate-900 text-xs">
                            {item.user.name ?? '-'}
                        </h3>
                        <span className="font-mono text-[10px] text-emerald-600">
                            {item.employee_code}
                        </span>
                    </div>
                </div>
                <span
                    className={`badge ${item.user.is_active
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                >
                    {item.user.is_active ? "Aktif" : "Nonaktif"}
                </span>
            </div>

            {/* Informasi Detail dengan Ikon */}
            <div className="text-xs text-slate-600 flex flex-col gap-1.5 bg-white p-2.5 rounded-lg border border-slate-100">
                <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-slate-700 truncate">{item.user.email}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-slate-700">{item.division?.name ?? '-'}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-slate-700">{item.position || "-"}</span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-100 mt-0.5">
                    <span className="text-[11px] text-slate-400">Role Akun:</span>
                    <span className={`capitalize text-[10px] font-semibold px-2 py-0.5 rounded-md border ${getRoleBadgeStyle(item.user.role)}`}>
                        {item.user.role}
                    </span>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1 border-t border-slate-200/60">
                <button
                    onClick={() => onDetail(item)}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                >
                    <Eye className="w-3.5 h-3.5" /> Detail
                </button>
                <button
                    disabled={!!item.archived_at} onClick={() => onEdit(item)}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 text-blue-600 bg-blue-50 border border-blue-100 rounded-lg hover:bg-blue-100 cursor-pointer transition-colors"
                >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                    onClick={() => onArchive(item)}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 text-red-600 bg-red-50 border border-red-100 rounded-lg hover:bg-red-100 cursor-pointer transition-colors"
                >
                    <Archive className="w-3.5 h-3.5" /> {item.archived_at?"Pulihkan":"Arsipkan"}
                </button>
            </div>
        </div>
    )}/>;
}
