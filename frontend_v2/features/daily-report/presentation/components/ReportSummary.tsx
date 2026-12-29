import { Users, FileCheck2, Clock, AlarmClockOff, UserMinus, CircleHelp } from "lucide-react";
import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import StatCard from "@/features/dashboard/presentation/components/StatCard";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { reportClock } from "../monitoring";
import { dateLabel } from "@/features/attendance/presentation/attendance";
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
  const values = data ? totals(data) : [];
  return <section aria-label="Ringkasan laporan" className="flex flex-col gap-3">
    {data ? <p className="text-sm text-slate-600">{dateLabel(data.date)} · {data.deadline_at
      ? "Batas pengiriman " + reportClock(data.deadline_at) : "Batas waktu tidak diketahui"} · Wajib terkirim {data.metrics.required_submitted}/{data.metrics.required} ({percent(data.metrics.percentage)})</p> :
      <LoadingRegion label="Memuat ringkasan laporan" className="flex flex-wrap gap-x-2">
        <Skeleton className="h-5 w-36"/><Skeleton className="h-5 w-48"/><Skeleton className="h-5 w-52"/>
      </LoadingRegion>}
    <motion.div {...stagger} className={grid} aria-busy={!data}>
      {cards.map((title, i) => <motion.div key={title} custom={i} variants={item}>
        <StatCard loading={!data} title={title === "total" ? "Total karyawan" : labels[title][0]} value={values[i]}
          icon={presentation[title][0]} tone={presentation[title][1]} />
      </motion.div>)}
    </motion.div>
  </section>;
}
