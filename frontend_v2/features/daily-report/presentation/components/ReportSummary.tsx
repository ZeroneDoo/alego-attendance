import { Users, FileCheck2, Clock, AlarmClockOff, UserMinus, CircleHelp } from "lucide-react";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { clock, dateLabel } from "@/features/attendance/presentation/attendance";
import type { ReportMonitoring } from "../../data/types/daily-report.type";
import { labels, statuses, totals } from "../monitoring";

const icons = [Users, FileCheck2, Clock, AlarmClockOff, UserMinus, CircleHelp];
const grid = "grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6";
const cards = [["Total karyawan", "bg-slate-100 text-slate-700"], ...statuses.map(s => labels[s])];
const card = "min-w-0 rounded-2xl border border-border bg-white p-3 shadow-sm sm:p-4";

export default function ReportSummary({ data }: { data?: ReportMonitoring }) {
  if (!data) return <LoadingRegion label="Memuat ringkasan laporan" className={grid}>
    {cards.map(([name]) => <div className={card} key={name}>
      <Skeleton className="h-8 w-8" /><Skeleton className="mt-2 h-11 w-4/5" />
    </div>)}
  </LoadingRegion>;
  const values = totals(data);
  return <section aria-label="Ringkasan laporan" className="space-y-3">
    <p className="text-sm text-slate-600">{dateLabel(data.date)} · {data.deadline_at
      ? "Batas pengiriman " + clock(data.deadline_at) + " WIB" : "Batas waktu tidak diketahui"}</p>
    <dl className={grid}>{cards.map(([name, color], index) => {
      const Icon = icons[index];
      return <div className={card} key={name}>
        <dt className="flex flex-col items-start gap-2 text-xs font-medium text-slate-600">
          <Icon aria-hidden className={"rounded-lg p-1.5 " + color} size={30}/>{name}
        </dt>
        <dd className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">{values[index]}</dd>
      </div>;
    })}</dl>
  </section>;
}
