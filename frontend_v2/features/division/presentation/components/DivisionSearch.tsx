"use client";

import React from "react";
import { Search, SlidersHorizontal, ChevronDown, ChevronUp } from "lucide-react";

interface DivisionSearchProps {
    searchQuery: string;
    onSearchChange: (value: string) => void;
    isFilterOpen: boolean;
    onToggleFilter: () => void;
}

export default function DivisionSearch({
    searchQuery,
    onSearchChange,
    isFilterOpen,
    onToggleFilter,
}: DivisionSearchProps) {
    return (
        <div className="flex flex-col sm:flex-row items-center gap-2">
            <div className="relative w-full flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                    type="search" aria-label="Cari divisi"
                    placeholder="Cari divisi"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2 field transition-colors placeholder:text-slate-400 shadow-xs"
                />
            </div>

            <button
                aria-expanded={isFilterOpen}
                onClick={onToggleFilter}
                className={`w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 min-h-control py-2 text-sm font-medium rounded-control border transition-colors cursor-pointer whitespace-nowrap shadow-xs ${isFilterOpen
                        ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
            >
                <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
                <span>Filter</span>
                {isFilterOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
        </div>
    );
}