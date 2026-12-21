import { Users, LogIn, LogOut, ClipboardCheck } from "lucide-react";
import { useAttendanceMonitoring } from "@/features/attendance/presentation/hooks/useAttendances";
import { useDayChange } from "@/features/attendance/presentation/hooks/useDayChange";
import { useReportList, useReportMonitoring } from "@/features/daily-report/presentation/hooks/useReports";
import RecentCorrections from "./RecentCorrections";
import { calendarLabel, percent } from "../attendanceDashboard";
import StatCard from "./StatCard";
import AttendanceOverview from "./AttendanceOverview";
import AttendanceChart from "./AttendanceChart";
import { Grid, Heading, Panel, Result } from "./Dashboard";
import { Gauge, Reports } from "./Reports";

export default function ManagementSummary({ description }: { description: string }) {
  const attendance = useAttendanceMonitoring({ per_page: 5 });
  const reports = useReportMonitoring({ per_page: 1 });
  const list = useReportList({ per_page: 5 });
  const data = attendance.data?.data;
  const day = data?.summary.find(d => d.date === data.today);
  const date = data?.today ?? reports.data?.date;
  useDayChange(data?.today);

  return <div className="space-y-4">
    <Heading title="Dashboard" detail={description} date={date} />
    <Grid layout="metrics">
      <StatCard title="Karyawan aktif" icon={Users} tone="violet" query={attendance}
        value={data?.employees.total} hint={day ? calendarLabel(day.effective_working_day,day.holiday) : "Hari ini"} />
      <StatCard title="Sudah check-in" icon={LogIn} tone="emerald" query={attendance}
        value={day?.checked_in} hint={day ? day.effective_working_day === false ? day.voluntary + " sukarela" : percent(day.percentage) + " dari " + (day.required ?? "—") + " wajib hadir" : "Hari ini"} />
      <StatCard title="Sudah check-out" icon={LogOut} tone="blue" query={attendance}
        value={day?.checked_out} hint={day ? day.awaiting_check_out + " belum keluar" : "Hari ini"} />
      <StatCard title="Laporan terkirim" icon={ClipboardCheck} tone="amber" query={reports}
        value={reports.data?.summary.submitted} hint={reports.data ? reports.data.metrics.required_submitted + " wajib · " + reports.data.metrics.optional_submitted + " opsional" : "Hari ini"} />
    </Grid>
    <Grid layout="charts">
      <Panel title="Absensi mingguan">
        {day && <div className="mb-3 flex flex-wrap gap-2 text-xs">
          <span className="badge bg-slate-100 text-slate-700">{day.effective_working_day ? day.no_check_in + " belum masuk" : calendarLabel(day.effective_working_day,day.holiday)}</span>
          <span className="badge bg-amber-50 text-amber-800">{day.leave_counts.permission} Izin</span>
          <span className="badge bg-rose-50 text-rose-800">{day.leave_counts.sick} Sakit</span>
          <span className="badge bg-violet-50 text-violet-800">{day.leave_counts.leave} Cuti</span>
        </div>}
        {date ? <AttendanceChart today={date} /> : <Result query={attendance}>{null}</Result>}
      </Panel>
      <Panel title="Laporan hari ini">
        <Result query={reports}>{reports.data && <Gauge data={reports.data} />}</Result>
      </Panel>
    </Grid>
    <Grid layout="pair">
      <Panel title="Absensi hari ini">
        <Result query={attendance}>{data && <AttendanceOverview data={data} />}</Result>
      </Panel>
      <Panel title="Laporan harian">
        <Result query={list}>{list.data && <Reports reports={list.data.data} />}</Result>
      </Panel>
    </Grid>
    <RecentCorrections/>
  </div>;
}
