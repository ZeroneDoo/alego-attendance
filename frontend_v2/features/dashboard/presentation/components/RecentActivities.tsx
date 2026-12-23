import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { recentActivities } from "@/data/mock-data";
import type { ActivityStatus } from "@/lib/types";

const statusStyles: Record<ActivityStatus, string> = {
  Completed: "bg-[#e5f7ee] text-[#087a50]",
  "In Progress": "bg-[#dcefe6] text-[#16885e]",
  Pending: "bg-[#f0f2f0] text-[#66716b]",
  Overdue: "bg-[#fdecec] text-[#e5484d]",
};

export default function RecentActivities() {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-[#e8ece9] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-[#151a17]">Recent Employee Activities</h3>
        <Link
          href="/activities"
          className="flex items-center gap-1 text-sm font-medium text-[#087a50] hover:text-[#064b35]"
        >
          View All
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-4 space-y-1 overflow-x-auto">
        <div className="min-w-[520px] space-y-1">
          {recentActivities.map((a) => (
            <div
              key={a.id}
              className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-[#f7faf8]"
            >
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                style={{ backgroundColor: a.color }}
              >
                {a.initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#151a17]">
                  {a.name}
                  <span className="ml-1.5 font-normal text-[#89938d]">· {a.division}</span>
                </p>
                <p className="truncate text-xs text-[#66716b]">
                  {a.description}
                  <span className="text-[#89938d]"> · {a.relatedTarget}</span>
                </p>
              </div>
              <span className="shrink-0 text-[11px] text-[#89938d]">{a.date}</span>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${statusStyles[a.status]}`}
              >
                {a.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}