"use client";

import { Eye, Edit2, Trash2, Network } from "lucide-react";
import type { Employee } from "../../data/types/employee.type";

interface EmployeeTableProps {
    items: Employee[];
    onDetail: (item: Employee) => void;
    onEdit: (item: Employee) => void;
    onDelete: (item: Employee) => void;
}

export default function EmployeeTable({
    items,
    onDetail,
    onEdit,
    onDelete,
}: EmployeeTableProps) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm hidden md:table">
                <thead className="bg-slate-50/70 border-b border-slate-200 text-slate-500 font-medium text-xs uppercase tracking-wider">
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
                                <span className="capitalize text-xs font-medium text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-md border border-slate-200">
                                    {item.user.role}
                                </span>
                            </td>
                            <td className="px-6 py-4">
                                <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.user.is_active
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
                                        className="p-1.5 text-slate-400 hover:text-emerald-600 rounded-md hover:bg-emerald-50 transition-colors cursor-pointer"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => onEdit(item)}
                                        title="Edit"
                                        className="p-1.5 text-slate-400 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors cursor-pointer"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => onDelete(item)}
                                        title="Hapus"
                                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors cursor-pointer"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Mobile Card List */}
            <div className="grid grid-cols-1 gap-2 p-2.5 md:hidden">
                {items.map((item, index) => (
                    <div
                        key={index}
                        className="bg-slate-50/60 p-2.5 rounded-xl border border-slate-200/80 flex flex-col gap-2"
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-xs">
                                    {item.user.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-semibold text-slate-900 text-xs">
                                        {item.user.name}
                                    </h3>
                                    <span className="font-mono text-[10px] text-emerald-600">
                                        {item.employee_code}
                                    </span>
                                </div>
                            </div>
                            <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${item.user.is_active
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                    : "bg-slate-100 text-slate-600 border border-slate-200"
                                    }`}
                            >
                                {item.user.is_active ? "Active" : "Inactive"}
                            </span>
                        </div>

                        <div className="text-[11px] text-slate-600 flex flex-col gap-0.5 bg-white p-2 rounded-lg border border-slate-100">
                            <div>Email: <span className="font-medium text-slate-800">{item.user.email}</span></div>
                            <div>Divisi: <span className="font-medium text-slate-800">{item.division?.name}</span></div>
                            <div>Posisi: <span className="font-medium text-slate-800">{item.position || "-"}</span></div>
                            <div>Role: <span className="font-medium text-slate-800 capitalize">{item.user.role}</span></div>
                        </div>

                        <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-slate-200/60">
                            <button
                                onClick={() => onDetail(item)}
                                className="flex items-center gap-1 text-[11px] px-2 py-1 text-slate-600 bg-white border border-slate-200 rounded-md cursor-pointer"
                            >
                                <Eye className="w-3 h-3" /> Detail
                            </button>
                            <button
                                onClick={() => onEdit(item)}
                                className="flex items-center gap-1 text-[11px] px-2 py-1 text-blue-600 bg-blue-50 border border-blue-100 rounded-md cursor-pointer"
                            >
                                <Edit2 className="w-3 h-3" /> Edit
                            </button>
                            <button
                                onClick={() => onDelete(item)}
                                className="flex items-center gap-1 text-[11px] px-2 py-1 text-red-600 bg-red-50 border border-red-100 rounded-md cursor-pointer"
                            >
                                <Trash2 className="w-3 h-3" /> Hapus
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}