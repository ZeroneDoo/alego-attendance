"use client";

import { useContext } from "react";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import type { EmployeeRole, EmployeeStatus } from "../../data/types/employee.type";
import type { Division } from "@/features/division/data/types/division.type";

interface EmployeeFilterProps {
    statusFilter: EmployeeStatus;
    onStatusChange: (status: EmployeeStatus) => void;
    roleFilter: string;
    onRoleChange: (role: EmployeeRole | "all") => void;
    divisionFilter: string; // Tambahan state filter divisi
    onDivisionChange: (divisionId: string) => void; // Handler filter divisi
    divisions: Division[]; // List data divisi dari API/database
    filteredCount?: number;
    totalCount?: number;
}

export default function EmployeeFilter({
    statusFilter,
    onStatusChange,
    roleFilter,
    onRoleChange,
    divisionFilter,
    onDivisionChange,
    divisions,
    filteredCount,
    totalCount,
}: EmployeeFilterProps) {
    const canAssignAdmin=useContext(CurrentUser)?.role==="super_admin";
    const statusTabs: {
        label: string;
        value: EmployeeStatus;
    }[] = [
            { label: "Semua", value: "all" },
            { label: "Active", value: "active" },
            { label: "Inactive", value: "inactive" },
        ];

    const roleTabs: {
        label: string;
        value: EmployeeRole | "all";
    }[] = [
            { label: "Semua", value: "all" },
            { label: "Admin", value: "admin" },
            { label: "Employee", value: "employee" },
        ];

    return (
        <div className="flex flex-col gap-3 pt-3 border-t border-slate-200/60 animate-fadeIn">

            {/* Bagian Grid Filter (3 Kolom di Desktop, 1 Kolom di Mobile, otomatis ke baris baru jika > 3) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">

                {/* Filter Status */}
                <div className="flex flex-col gap-1">
                    <label className="text-[10px] md:text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Status
                    </label>
                    <div className="flex flex-wrap items-center gap-1">
                        {statusTabs.map((tab) => (
                            <button
                                key={tab.value}
                                onClick={() => onStatusChange(tab.value)}
                                className={`px-2.5 py-1 rounded-control text-xs font-medium transition-colors cursor-pointer ${statusFilter === tab.value
                                        ? "bg-emerald-600 text-white shadow-xs"
                                        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Filter Role */}
                <div className="flex flex-col gap-1">
                    <label className="text-[10px] md:text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Role
                    </label>
                    <div className="flex flex-wrap items-center gap-1">
                        {roleTabs.filter(t=>canAssignAdmin||t.value!=="admin").map((tab) => (
                            <button
                                key={tab.value}
                                onClick={() => onRoleChange(tab.value)}
                                className={`px-2.5 py-1 rounded-control text-xs font-medium transition-colors cursor-pointer ${roleFilter === tab.value
                                        ? "bg-emerald-600 text-white shadow-xs"
                                        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Filter Divisi (Kolom ke-3 pada Desktop) */}
                <div className="flex flex-col gap-1">
                    <label className="text-[10px] md:text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Divisi
                    </label>
                    <div className="flex flex-wrap items-center gap-1">
                        {/* Opsi "Semua" untuk Divisi */}
                        <button
                            onClick={() => onDivisionChange("all")}
                            className={`px-2.5 py-1 rounded-control text-xs font-medium transition-colors cursor-pointer ${divisionFilter === "all"
                                    ? "bg-emerald-600 text-white shadow-xs"
                                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                                }`}
                        >
                            Semua
                        </button>

                        {/* List Divisi Dinamis */}
                        {divisions.map((div, index) => (
                            <button
                                key={index}
                                onClick={() => onDivisionChange(div.id)}
                                className={`px-2.5 py-1 rounded-control text-xs font-medium transition-colors cursor-pointer ${divisionFilter === div.id
                                        ? "bg-emerald-600 text-white shadow-xs"
                                        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                                    }`}
                            >
                                {div.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Catatan: Jika ada filter ke-4 atau lebih ditambahkan di masa depan, 
                    grid-cols-3 otomatis akan merapikannya turun ke baris berikutnya. */}

            </div>

            {/* Baris Informasi Jumlah Data */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 px-0.5 text-xs">
                <span className="text-slate-500 font-medium">
                    Menampilkan{" "}
                    <span className="font-semibold text-slate-700">
                        {filteredCount ?? "…"}
                    </span>{" "}
                    dari{" "}
                    <span className="font-semibold text-slate-700">
                        {totalCount ?? "…"}
                    </span>{" "}
                    data
                </span>
            </div>
        </div>
    );
}
