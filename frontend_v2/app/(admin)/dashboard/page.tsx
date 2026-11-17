import { Plus, FileDown } from "lucide-react";
import { statCards } from "@/data/mock-data";
import StatCard from "@/features/dashboard/presentation/components/StatCard";
import AttendanceChart from "@/features/dashboard/presentation/components/AttendanceChart";
import AttendanceOverview from "@/features/dashboard/presentation/components/AttendanceOverview";
import ActiveTargets from "@/features/dashboard/presentation/components/ActiveTargets";
import RecentActivities from "@/features/dashboard/presentation/components/RecentActivities";
import TargetProgress from "@/features/dashboard/presentation/components/TargetProgress";
import AttendanceSnapshot from "@/features/dashboard/presentation/components/AttendanceSnapshot";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#151a17]">Dashboard</h1>
          <p className="mt-1 text-sm text-[#89938d]">
            Monitor employee attendance, targets, and team performance.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex h-10 items-center gap-2 rounded-xl bg-[#087a50] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#064b35]">
            <Plus className="h-4 w-4" />
            Add Target
          </button>
          <button className="flex h-10 items-center gap-2 rounded-xl border border-[#e8ece9] bg-white px-4 text-sm font-semibold text-[#151a17] transition-colors hover:bg-[#f7faf8]">
            <FileDown className="h-4 w-4 text-[#89938d]" />
            Export Report
          </button>
        </div>
      </div>

      {/* Row 1: Stat cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <StatCard key={card.id} data={card} />
        ))}
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-[#e8ece9] bg-white p-5 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-[#151a17]">
                Employee Attendance Analytics
              </h3>
              <p className="mt-0.5 text-xs text-[#89938d]">Last 7 days</p>
            </div>
            <div className="flex items-center gap-3">
              <Legend color="#087a50" label="Present" />
              <Legend color="#63b99a" label="Late" />
              <Legend color="#dcefe6" label="Absent" />
            </div>
          </div>
          <AttendanceChart />
        </div>

        <div>
          <AttendanceOverview />
        </div>

        <div>
          <ActiveTargets />
        </div>
      </div>

      {/* Row 3 */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div>
          <RecentActivities />
        </div>
        <div>
          <TargetProgress />
        </div>
        <div>
          <AttendanceSnapshot />
        </div>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-[#66716b]">
      <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}