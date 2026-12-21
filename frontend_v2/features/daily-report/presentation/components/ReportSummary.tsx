import { Users, FileCheck2, Clock, AlarmClockOff, UserMinus, CircleHelp } from "lucide-react";
import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import StatCard from "@/features/dashboard/presentation/components/StatCard";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { clock, dateLabel } from "@/features/attendance/presentation/attendance";
import type { ReportMonitoring } from "../../data/types/daily-report.type";
import { percent } from "@/features/dashboard/presentation/attendanceDashboard";
import { labels, summaryStatuses, totals } from "../monitoring";

const presentation = {
  total: [Users, "blue"], submitted: [FileCheck2, "emerald"], pending: [Clock, "amber"],
  exempt: [UserMinus, "violet"], optional: [Clock, "blue"], missed: [AlarmClockOff, "rose"], not_checked_in: [UserMinus, "neutral"],
  unknown: [CircleHelp, "violet"],
} as const;

export default function ReportSummary({ data }: { data?: ReportMonitoring }) {
  const grid = "grid grid-cols-2 gap-3 sm:grid-cols-3 " +
    (data?.summary.exempt ? "xl:grid-cols-7" : data?.obligation === "optional" ? "xl:grid-cols-5" : "xl:grid-cols-6");
  const cards = ["total" as const, ...summaryStatuses(data)];
  const { stagger, item } = usePatterns();
  if (!data) return <LoadingRegion label="Memuat ringkasan laporan" className={grid}>
    {cards.map(name => <div className="panel p-3" key={name}>
      <Skeleton className="h-8 w-8" /><Skeleton className="mt-2 h-11 w-4/5" />
    </div>)}
  </LoadingRegion>;
  const values = totals(data);
  return <section aria-label="Ringkasan laporan" className="space-y-3">
    <p className="text-sm text-slate-600">{dateLabel(data.date)} · {data.deadline_at
      ? "Batas pengiriman " + clock(data.deadline_at) + " WIB" : "Batas waktu tidak diketahui"} · Wajib terkirim {data.metrics.required_submitted}/{data.metrics.required} ({percent(data.metrics.percentage)})</p>
    <motion.div {...stagger} className={grid}>
      {cards.map((title, i) => <motion.div key={title} custom={i} variants={item}>
        <StatCard title={title === "total" ? "Total karyawan" : labels[title][0]} value={values[i]}
          icon={presentation[title][0]} tone={presentation[title][1]} />
      </motion.div>)}
    </motion.div>
  </section>;
}
