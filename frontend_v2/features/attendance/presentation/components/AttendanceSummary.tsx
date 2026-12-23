import { calendarLabel, percent } from "@/features/dashboard/presentation/attendanceDashboard";
import { Users, LogIn, LogOut, Clock } from "lucide-react";
import StatCard from "@/features/dashboard/presentation/components/StatCard";
import { Grid } from "@/features/dashboard/presentation/components/Dashboard";
import type { DailyMonitoringSummary } from "../../data/types/attendance.type";
import { dailyTotals } from "../monitoring";
import { dateLabel } from "../attendance";

export default function Summary({ day }: { day: DailyMonitoringSummary }) {
  const [total, entered, left, waiting] = dailyTotals(day);
  return <section aria-label="Ringkasan harian">
    <Grid layout="metrics">
      <StatCard title="Total karyawan" value={total} icon={Users} tone="violet" hint={calendarLabel(day.effective_working_day,day.holiday)} />
      <StatCard title="Sudah check-in" value={entered} icon={LogIn} tone="emerald" hint={day.effective_working_day === false ? day.voluntary + " sukarela" : percent(day.percentage) + " dari " + (day.required ?? "—") + " wajib"} />
      <StatCard title="Sudah check-out" value={left} icon={LogOut} tone="blue" hint={day.awaiting_check_out + " belum check-out"} />
      <StatCard title="Belum check-in" value={day.effective_working_day == null ? "—" : waiting} icon={Clock} tone="neutral" hint={day.on_leave ? day.on_leave + " izin, sakit atau cuti" : dateLabel(day.date)} />
    </Grid>
  </section>;
}
