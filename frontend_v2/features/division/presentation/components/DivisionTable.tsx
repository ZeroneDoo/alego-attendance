"use client";

import { Eye, Edit2, Trash2, Network, FileText } from "lucide-react";
import type { Division } from "../../data/types/division.type";

interface DivisionTableProps {
    items: Division[];
    onDetail: (item: Division) => void;
    onEdit: (item: Division) => void;
    onDelete: (item: Division) => void;
}

export default function DivisionTable({
    items,
    onDetail,
    onEdit,
    onDelete,
}: DivisionTableProps) {
    return (
        <div className="overflow-x-auto">
            {/* Desktop Table View */}
            <table className="w-full text-left text-sm hidden md:table">
                <thead className="bg-slate-50/70 border-b border-slate-200 text-slate-500 font-medium text-xs uppercase tracking-wider">
                    <tr>
                        <th className="px-6 py-3.5 w-16">No</th>
                        <th className="px-6 py-3.5">Nama Divisi</th>
                        <th className="px-6 py-3.5">Deskripsi</th>
                        <th className="px-6 py-3.5">Status</th>
                        <th className="px-6 py-3.5 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                    {items.map((item, index) => (
                        <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="px-6 py-4 font-medium text-slate-500">
                                {index + 1}
                            </td>
                            <td className="px-6 py-4 font-semibold text-slate-900">
                                {item.name}
                            </td>
                            <td className="px-6 py-4 text-slate-500 max-w-xs truncate">
                                {item.description || "-"}
                            </td>
                            <td className="px-6 py-4">
                                <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.is_active
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                        : "bg-slate-100 text-slate-600 border border-slate-200"
                                        }`}
                                >
                                    {item.is_active ? "Active" : "Inactive"}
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

            {/* Mobile Card List View */}
            <div className="grid grid-cols-1 gap-2.5 p-2.5 md:hidden">
                {items.map((item, index) => (
                    <div
                        key={item.id}
                        className="bg-slate-50/60 p-3 rounded-xl border border-slate-200/80 flex flex-col gap-2.5 shadow-2xs"
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2.5">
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
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium ${item.is_active
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                    : "bg-slate-100 text-slate-600 border border-slate-200"
                                    }`}
                            >
                                {item.is_active ? "Active" : "Inactive"}
                            </span>
                        </div>

                        {/* Deskripsi dengan Ikon FileText */}
                        <div className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-slate-100 text-[11px] text-slate-600">
                            <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span className="leading-relaxed">
                                {item.description || "Tidak ada deskripsi."}
                            </span>
                        </div>

                        <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-slate-200/60">
                            <button
                                onClick={() => onDetail(item)}
                                className="flex items-center gap-1 text-[11px] px-2.5 py-1 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                            >
                                <Eye className="w-3.5 h-3.5" /> Detail
                            </button>
                            <button
                                onClick={() => onEdit(item)}
                                className="flex items-center gap-1 text-[11px] px-2.5 py-1 text-blue-600 bg-blue-50 border border-blue-100 rounded-lg hover:bg-blue-100 cursor-pointer transition-colors"
                            >
                                <Edit2 className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button
                                onClick={() => onDelete(item)}
                                className="flex items-center gap-1 text-[11px] px-2.5 py-1 text-red-600 bg-red-50 border border-red-100 rounded-lg hover:bg-red-100 cursor-pointer transition-colors"
                            >
                                <Trash2 className="w-3.5 h-3.5" /> Hapus
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}