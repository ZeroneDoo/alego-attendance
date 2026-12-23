import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { activeTargets } from "@/data/mock-data";
import type { TargetStatus } from "@/lib/types";

const statusStyles: Record<TargetStatus, string> = {
  "In Progress": "bg-[#dcefe6] text-[#087a50]",
  Completed: "bg-[#e5f7ee] text-[#087a50]",
  Pending: "bg-[#f0f2f0] text-[#66716b]",
};

export default function ActiveTargets() {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-[#e8ece9] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-[#151a17]">Active Targets</h3>
        <Link
          href="/targets"
          className="flex items-center gap-1 text-sm font-medium text-[#087a50] hover:text-[#064b35]"
        >
          View All
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-4 space-y-4">
        {activeTargets.map((t) => (
          <div
            key={t.id}
            className="rounded-xl border border-[#e8ece9] p-3.5 transition-colors hover:bg-[#f7faf8]"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-[#151a17]">{t.title}</p>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${statusStyles[t.status]}`}
              >
                {t.status}
              </span>
            </div>
            <div className="mt-1.5 text-xs text-[#89938d]">
              {t.employee} · {t.division}
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-[#89938d]">
              <span>Deadline: {t.deadline}</span>
              <span className="font-semibold text-[#087a50]">{t.progress}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#f0f2f0]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#087a50] to-[#63b99a]"
                style={{ width: `${t.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}