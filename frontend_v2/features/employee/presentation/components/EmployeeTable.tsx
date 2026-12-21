"use client";

import { Eye, Edit2, Archive, Mail, Building2, Briefcase } from "lucide-react";
import type { Employee } from "../../data/types/employee.type";

interface EmployeeTableProps {
    items: Employee[];
    onDetail: (item: Employee) => void;
    onEdit: (item: Employee) => void;
    onArchive: (item: Employee) => void;
}

export default function EmployeeTable({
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

    return (
        <div className="overflow-x-auto">
            {/* Desktop Table */}
            <table className="w-full text-left text-sm hidden md:table">
                <thead className="bg-background border-b border-border text-slate-600 font-medium text-xs uppercase tracking-wide">
                    <tr>
                        <th className="px-6 py-3.5 w-16">No</th>
                        <th className="px-6 py-3.5">Karyawan & Akun</th>
                        <th className="px-6 py-3.5">Divisi & Posisi</th>
                        <th className="px-6 py-3.5">Role</th>
                        <th className="px-6 py-3.5">Status</th>
                        <th className="px-6 py-3.5 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                    {items.map((item, index) => (
                        <tr key={index} className="hover:bg-slate-50/60 transition-colors">
                            <td className="px-6 py-4 font-medium text-slate-500">
                                {index + 1}
                            </td>
                            <td className="px-6 py-4">
                                <div className="font-semibold text-slate-900">{item.user.name ?? '-'}</div>
                                <div className="font-mono text-xs text-slate-400">{item.employee_code} • {item.user.email}</div>
                            </td>
                            <td className="px-6 py-4">
                                <div className="font-medium text-slate-800">{item.division?.name}</div>
                                <div className="text-xs text-slate-400">{item.position || "-"}</div>
                            </td>
                            <td className="px-6 py-4">
                                <span className={`capitalize text-xs font-semibold px-2.5 py-0.5 rounded-md border ${getRoleBadgeStyle(item.user.role)}`}>
                                    {item.user.role}
                                </span>
                            </td>
                            <td className="px-6 py-4">
                                <span
                                    className={`badge ${item.user.is_active
                                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                            : "bg-slate-100 text-slate-600 border border-slate-200"
                                        }`}
                                >
                                    {item.user.is_active ? "Active" : "Inactive"}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                    <button
                                        onClick={() => onDetail(item)}
                                        title="Detail"
                                        className="p-2 text-muted hover:text-emerald-600 rounded-control hover:bg-emerald-50 transition-colors cursor-pointer"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </button>
                                    <button
                                        disabled={!!item.archived_at} onClick={() => onEdit(item)}
                                        title="Edit"
                                        className="p-2 text-muted hover:text-blue-600 rounded-control hover:bg-blue-50 transition-colors cursor-pointer"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => onArchive(item)}
                                        title={item.archived_at?"Pulihkan":"Arsipkan"}
                                        className="p-2 text-muted hover:text-red-600 rounded-control hover:bg-red-50 transition-colors cursor-pointer"
                                    >
                                        <Archive className="w-4 h-4" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Mobile Card List */}
            <div className="grid grid-cols-1 gap-2.5 p-2.5 md:hidden">
                {items.map((item, index) => (
                    <div
                        key={index}
                        className="bg-background p-3 rounded-card border border-border flex flex-col gap-2.5 shadow-2xs"
                    >
                        {/* Header Card: Avatar, Nama, Kode & Status */}
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-xs shrink-0">
                                    {item.user.name ? item.user.name.charAt(0).toUpperCase() : "U"}
                                </div>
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
                                {item.user.is_active ? "Active" : "Inactive"}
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
                        <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-slate-200/60">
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
                ))}
            </div>
        </div>
    );
}
