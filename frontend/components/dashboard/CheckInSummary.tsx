"use client";

import { recentCheckIns } from "@/data/mock-data";
import Avatar from "@/components/shared/Avatar";
import { cn } from "@/lib/utils";

const statusColor: Record<string, string> = {
  Hadir: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Terlambat: "bg-rose-50 text-rose-600 ring-rose-200",
  WFA: "bg-accent/40 text-secondary ring-tertiary/40",
};

export default function CheckInSummary() {
  return (
    <ul className="divide-y divide-slate-50">
      {recentCheckIns.map((c) => (
        <li key={c.id} className="flex items-center gap-3 py-3">
          <Avatar name={c.employee} id={c.id} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-800">
              {c.employee}
            </p>
            <p className="truncate text-xs text-slate-400">{c.division}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-xs font-medium text-slate-500">{c.time}</span>
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset",
                statusColor[c.status]
              )}
            >
              {c.status}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}