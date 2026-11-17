"use client";

import type { EmployeeStatus } from "../../data/types/employee.type";

// Definisikan tipe untuk Role
export type EmployeeRole = "all" | "admin" | "employee" | "manager";

interface EmployeeFilterProps {
    statusFilter: EmployeeStatus;
    onStatusChange: (status: EmployeeStatus) => void;
    roleFilter: EmployeeRole;
    onRoleChange: (role: EmployeeRole) => void;
    filteredCount: number;
    totalCount: number;
}

export default function EmployeeFilter({
    statusFilter,
    onStatusChange,
    roleFilter,
    onRoleChange,
    filteredCount,
    totalCount,
}: EmployeeFilterProps) {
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
        value: EmployeeRole;
    }[] = [
            { label: "Semua", value: "all" },
            { label: "Admin", value: "admin" },
            { label: "Employee", value: "employee" },
        ];

    return (
        <div className="flex flex-col gap-3 pt-2.5 border-t border-slate-200/60 animate-fadeIn">

            {/* Filter Role */}
            <div className="flex flex-col gap-1.5">
                <label className="text-[10px] md:text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Role
                </label>

                <div className="flex flex-wrap items-center gap-1">
                    {roleTabs.map((tab) => (
                        <button
                            key={tab.value}
                            onClick={() => onRoleChange(tab.value)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] md:text-xs font-medium transition-all cursor-pointer ${roleFilter === tab.value
                                ? "bg-emerald-600 text-white shadow-xs"
                                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Filter Status */}
            <div className="flex flex-col gap-1.5 pt-2 border-t border-slate-100">
                <label className="text-[10px] md:text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Status
                </label>

                <div className="flex flex-wrap items-center gap-1">
                    {statusTabs.map((tab) => (
                        <button
                            key={tab.value}
                            onClick={() => onStatusChange(tab.value)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] md:text-xs font-medium transition-all cursor-pointer ${statusFilter === tab.value
                                ? "bg-emerald-600 text-white shadow-xs"
                                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Informasi Jumlah Data */}
            <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/60 px-0.5 text-[11px] md:text-xs">
                <span className="text-slate-500 font-medium">
                    Menampilkan{" "}
                    <span className="font-semibold text-slate-700">
                        {filteredCount}
                    </span>{" "}
                    dari{" "}
                    <span className="font-semibold text-slate-700">
                        {totalCount}
                    </span>{" "}
                    data
                </span>
            </div>
        </div>
    );
}