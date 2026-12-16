import type { DailyMonitoringSummary } from "@/features/attendance/data/types/attendance.type";
import { dateLabel } from "@/features/attendance/presentation/attendance";
import { trend } from "../attendanceDashboard";

export default function AttendanceChart({ days, today }: { days: DailyMonitoringSummary[]; today: string }) {
  const points = trend(days, today);
  const peak = Math.max(1, ...points.map(point => point.count ?? 0));
  return <section className="min-w-0 rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5">
    <h2 className="font-semibold">Jumlah check-in harian</h2>
    <p className="mt-1 text-xs text-[#66716b]">{dateLabel(days[0].date)} – {dateLabel(days[6].date)}</p>
    <ol className="mt-5 grid grid-cols-7 gap-1 text-center text-xs">
      {points.map(({ date, count }, i) => <li key={date} aria-current={date === today ? "date" : undefined}
        className={date === today ? "font-bold text-emerald-800" : "text-slate-600"}>
        <span className="sr-only">{dateLabel(date)}: </span>
        {count === null ? <><span aria-hidden>—</span><span className="sr-only">Mendatang</span></> : count}
        <div aria-hidden className="mx-auto my-2 flex h-24 w-4 items-end overflow-hidden rounded-lg bg-slate-50 sm:w-6">
          {count !== null && count > 0 && <div className="min-h-1 w-full rounded-lg bg-emerald-600"
            style={{ height: (count / peak) * 100 + "%" }}/>}
        </div>
        <span aria-hidden>{["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"][i]}</span>
      </li>)}
    </ol>
    <p className="mt-4 text-xs text-[#66716b]">Akun aktif saat ini · — Tanggal mendatang</p>
  </section>;
}
