
"use client";

import { DivisionStatus } from "../../data/types/division.type";

interface DivisionFilterProps {
    statusFilter: DivisionStatus;
    onStatusChange: (status: DivisionStatus) => void;
    filteredCount?: number;
    totalCount?: number;
}

export default function DivisionFilter({
    statusFilter,
    onStatusChange,
    filteredCount,
    totalCount,
}: DivisionFilterProps) {
    const tabs: {
        label: string;
        value: DivisionStatus;
    }[] = [
            { label: "Semua", value: "all" },
            { label: "Active", value: "active" },
            { label: "Inactive", value: "inactive" },
        ];

    return (
        <div className="flex flex-col gap-2.5 pt-2.5 border-t border-slate-200/60 animate-fadeIn">
            <div className="flex flex-col gap-1">
                <label className="text-[10px] md:text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Status
                </label>

                <div className="flex flex-wrap items-center gap-1">
                    {tabs.map((tab) => (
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

            <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/60 px-0.5 text-[11px] md:text-xs">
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
