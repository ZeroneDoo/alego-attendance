import { Users, CheckCircle, Target, Activity, ArrowUpRight } from "lucide-react";
import type { StatCardData } from "@/lib/types";

const iconMap = {
  users: Users,
  "check-in": CheckCircle,
  target: Target,
  activity: Activity,
};

export default function StatCard({ data }: { data: StatCardData }) {
  const Icon = iconMap[data.icon];

  if (data.highlight) {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#064b35] via-[#087a50] to-[#16885e] p-5 text-white shadow-sm">
        <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10" />
        <div className="absolute -bottom-12 -right-4 h-28 w-28 rounded-full bg-white/5" />
        <div className="relative flex items-start justify-between">
          <p className="text-sm font-medium text-white/80">Total Employees</p>
          <ArrowUpRight className="h-4 w-4 text-white/70" />
        </div>
        <p className="relative mt-6 text-4xl font-bold">{data.value}</p>
        <div className="relative mt-5 flex items-center gap-2 text-xs text-white/80">
          <span className="flex h-5 items-center gap-1 rounded-full bg-white/15 px-2 font-medium">
            ↑ {data.subtitle}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#e8ece9] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-[#66716b]">{data.title}</p>
        <ArrowUpRight className="h-4 w-4 text-[#89938d]" />
      </div>
      <div className="mt-6 flex items-end justify-between">
        <p className="text-4xl font-bold text-[#151a17]">{data.value}</p>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#dcefe6]">
          <Icon className="h-5 w-5 text-[#087a50]" strokeWidth={2} />
        </div>
      </div>
      <p className="mt-3 text-xs text-[#89938d]">{data.subtitle}</p>
    </div>
  );
}