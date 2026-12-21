import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import { useAttendanceMonitoring } from "@/features/attendance/presentation/hooks/useAttendances";
import { dateLabel } from "@/features/attendance/presentation/attendance";
import { monday } from "@/features/attendance/presentation/monitoring";
import { trend } from "../attendanceDashboard";
import { Result } from "./Dashboard";

export default function AttendanceChart({ today }: { today: string }) {
  const week = useAttendanceMonitoring({ week_start: monday(today), per_page: 1 });
  const { fadeUp } = usePatterns();
  const days = week.data?.data.summary ?? [];
  const points = trend(days, today);
  const entered = points.reduce((sum, p) => sum + (p.count ?? 0), 0);
  const left = days.reduce((sum, day) => sum + (day.date <= today ? day.checked_out : 0), 0);
  const step = Math.max(1, Math.ceil(Math.max(0, ...points.map(p => p.count ?? 0)) / 4));
  return <Result query={week}>
    {days.length !== 7 ? <p>Ringkasan mingguan belum tersedia.</p> :
      <motion.div {...fadeUp}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <p>{dateLabel(days[0].date)} – {dateLabel(days[6].date)}</p>
          <div className="flex gap-3">
            <span><i className="mr-1 inline-block size-2 rounded-full bg-primary" />Masuk <b>{entered}</b></span>
            <span><i className="mr-1 inline-block size-2 rounded-full bg-blue-500" />Keluar <b>{left}</b></span>
          </div>
        </div>
        <div className="relative mt-7 mb-9 ml-8 h-44 text-xs tabular-nums">
          {[0, 1, 2, 3, 4].map(i => <div key={i} className="absolute w-full border-t border-dashed border-border" style={{ bottom: i * 25 + "%" }}>
            <span className="absolute right-full mr-2 -translate-y-1/2 text-muted">{i * step}</span>
          </div>)}
          <ol className="absolute inset-0 grid grid-cols-7">
            {points.map(({ date, count }, i) => {
              const out = days[i].checked_out;
              return <li key={date} className="relative flex items-end justify-center gap-0.5 sm:gap-1"
                title={count === null ? "Mendatang" : count + (days[i].effective_working_day === false ? " sukarela, " : " masuk, ") + out + " keluar"}>
                {count === null ? <span className="mb-1 text-muted">—<span className="sr-only">Mendatang</span></span> :
                  [count, out].map((n, j) => <div key={j} style={{ height: n / (4 * step) * 100 + "%" }}
                    className={"relative w-[34%] max-w-7 rounded-t-full " + (j ? "bg-blue-500" : "bg-primary")}>
                    <span className="absolute bottom-full left-1/2 mb-0.5 -translate-x-1/2 text-[10px] text-slate-600 max-sm:sr-only">
                      {n}<span className="sr-only">{j ? " keluar" : " masuk"}</span>
                    </span>
                  </div>)}
                <span className={"absolute top-full mt-2 " + (date === today ? "font-semibold text-primary-dark" : "text-muted")}>
                  {days[i].effective_working_day === false && <span className="mr-1 text-slate-500" title={days[i].holiday || "Nonkerja"}>○</span>}{["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"][i]}
                </span>
              </li>;
            })}
          </ol>
        </div>
        <p className="text-xs text-muted">Karyawan aktif{points.some(p => p.count === null) && " · — Hari mendatang"}</p>
      </motion.div>}
  </Result>;
}
