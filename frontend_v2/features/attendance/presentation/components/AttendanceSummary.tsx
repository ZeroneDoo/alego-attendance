import { dateLabel } from "../attendance";
import { Users, LogIn, LogOut, Clock } from "lucide-react";
import type { DailyMonitoringSummary } from "../../data/types/attendance.type";
import { dailyTotals } from "../monitoring";

const card = "rounded-2xl border border-slate-200 bg-white shadow-sm";

export default function Summary({ day, title = "Ringkasan" }: { day: DailyMonitoringSummary; title?: string }) {
  const totals = dailyTotals(day);
  return <section aria-label="Ringkasan harian" className="space-y-2">
    <h2 className="font-semibold">{title} · {dateLabel(day.date)}</h2>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {["Total karyawan", "Sudah check-in", "Sudah check-out", "Belum check-in"].map((label, index) => {
        const Icon = [Users, LogIn, LogOut, Clock][index];
        return <div key={label} className={card + " flex flex-col justify-between gap-2 p-3 sm:p-4"}>
          <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <Icon aria-hidden className={"shrink-0 rounded-lg p-1.5 " + [
              "bg-slate-100 text-slate-700", "bg-emerald-50 text-emerald-700",
              "bg-blue-50 text-blue-700", "bg-amber-50 text-amber-800",
            ][index]} size={30}/>{label}
          </span>
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <strong className="text-xl text-slate-900 sm:text-2xl">{totals[index]}</strong>
            {index === 1 && <span className="text-xs text-amber-800">{day.awaiting_check_out} belum check-out</span>}
          </div>
        </div>;
      })}
    </div>
  </section>;
}
