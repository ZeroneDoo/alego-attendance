import { CalendarCheck, CircleCheck, LogIn, LogOut } from "lucide-react";
import { useAttendanceCalendar, useMyAttendance, useTodayAttendance } from "@/features/attendance/presentation/hooks/useAttendances";
import { Origin } from "@/features/correction/presentation/CorrectionModal";
import Obligation from "@/features/daily-report/presentation/components/Obligation";
import RecentCorrections from "./RecentCorrections";
import { calendarLabel } from "../attendanceDashboard";
import { LeaveBadge } from "@/features/leave/presentation/LeaveBadge";
import { actionFor, clock, dateLabel, monthGrid, summary } from "@/features/attendance/presentation/attendance";
import { useDayChange } from "@/features/attendance/presentation/hooks/useDayChange";
import { useTodayReport, useHistory } from "@/features/daily-report/presentation/hooks/useReports";
import { labels, reportLink } from "@/features/daily-report/presentation/monitoring";
import type { AttendanceCalendar } from "@/features/attendance/data/types/attendance.type";
import { personalLabel } from "../attendanceDashboard";
import StatCard from "./StatCard";
import { attendanceCells } from "./AttendanceOverview";
import { Action, Grid, Heading, Panel, Preview, Result } from "./Dashboard";
import { Reports } from "./Reports";

function Calendar({ data }: { data: AttendanceCalendar }) {
  const { start, days } = monthGrid(data.month);
  const records = new Map(data.attendances.map(a => [a.attendance_date, a]));
  return <>
    <div className="grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
      {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map(day =>
        <span key={day} className="mb-1 text-muted">{day}</span>)}
      {Array.from({ length: days }, (_, i) => {
        const date = data.month + "-" + String(i + 1).padStart(2, "0");
        const record = records.get(date);
        const label = record ? personalLabel(record) : date > data.today ? "Mendatang" : "Tanpa catatan";
        const color = record?.status === "completed" ? "bg-pale-green text-primary-dark" :
          record ? "bg-amber-50 text-amber-800" : date > data.today ? "text-muted" : "bg-background";
        return <span key={date} title={label} aria-current={date === data.today ? "date" : undefined}
          style={i === 0 ? { gridColumnStart: start + 1 } : undefined}
          className={"rounded-lg py-1.5 font-medium aria-[current=date]:ring-2 aria-[current=date]:ring-primary " + color}>
          {i + 1}<span className="sr-only"> {label}</span>
        </span>;
      })}
    </div>
    <p className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
      <span><i className="mr-1 inline-block size-2 rounded-full bg-primary" />Selesai</span>
      <span><i className="mr-1 inline-block size-2 rounded-full bg-amber-500" />Belum check-out</span>
    </p>
  </>;
}

export default function AttendanceSnapshot({ name, detail }: { name: string; detail: string }) {
  const today = useTodayAttendance();
  const report = useTodayReport();
  const attendance = today.data?.data;
  const date = attendance?.date ?? report.data?.date;
  useDayChange(attendance?.date);
  const month = date?.slice(0, 7) ?? "";
  const monthly = useAttendanceCalendar(month);
  const history = useMyAttendance({ page: 1, per_page: 5 });
  const reports = useHistory({ per_page: 5 });
  const monthLabel = month && new Date(month + "-01T00:00:00+07:00").toLocaleDateString("id-ID", {
    month: "long", year: "numeric", timeZone: "Asia/Jakarta",
  });
  const totals = monthly.data && summary(monthly.data.data.attendances);
  const action = actionFor(attendance);
  const entry = attendance?.attendance;
  const status = report.data;
  const link = status && reportLink(status, report.expired || report.isError);
  const calendarQuery = month ? monthly : today;

  return <div className="space-y-4">
    <Heading date={date} />
    <p className="wrap-anywhere text-sm text-muted"><strong className="text-foreground">{name}</strong> · {detail}</p>
    <Grid layout="metrics">
      <StatCard title="Check-in" icon={LogIn} query={today} tone="emerald" value={clock(entry?.check_in_at)} hint={attendance ? calendarLabel(attendance.calendar.effective_working_day,attendance.calendar.holiday_name) : "Hari ini · WIB"} />
      <StatCard title="Check-out" icon={LogOut} query={today} tone="blue" value={clock(entry?.check_out_at)} hint="Hari ini · WIB" />
      <StatCard title="Hari hadir" icon={CalendarCheck} query={calendarQuery} tone="violet" value={totals?.[0]} hint={monthLabel} />
      <StatCard title="Selesai" icon={CircleCheck} query={calendarQuery} tone="amber" value={totals?.[1]}
        hint={totals ? totals[2] + " belum check-out" : monthLabel} />
    </Grid>
    <Grid layout="personal">
      <Panel title="Aktivitas hari ini">
        <Result query={today}>{attendance && <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div><h3 className="font-medium">Absensi</h3>
            <p className="mt-1 text-label text-slate-600">{attendance.leave ? <LeaveBadge category={attendance.leave}/> : personalLabel(entry ?? null)}</p>
            {attendance.active_leave && <p className="mt-2 text-xs text-muted">Check-in dinonaktifkan selama izin efektif · {dateLabel(attendance.active_leave.start_date)} – {dateLabel(attendance.active_leave.end_date)}</p>}
            {entry && <Origin record={entry}/>}</div>
          <Action href="/attendance" emphasis={!!action && !today.isError} label={today.isError ? "Lihat absensi" :
            action === "check-in" ? "Check-in" : action === "check-out" ? "Check-out" : "Lihat absensi"} />
        </div>}</Result>
        <div className="space-y-3 border-t border-border pt-4">
          <h3 className="font-medium">Laporan harian</h3>
          <Result query={report}>{status && link && <>
            <div className="flex flex-wrap items-center gap-2 text-label">
              <span className={"badge " + labels[status.status][1]}>{labels[status.status][0]}</span>
              {status.deadline_at ? "Batas pengiriman " + clock(status.deadline_at) + " WIB" : "Batas waktu belum diketahui"}
            </div>
            <Obligation value={status.obligation}/>
            <p className="text-label text-slate-600">{link.description}</p>
            <Action href="/daily-reports" label={link.label} />
          </>}</Result>
        </div>
      </Panel>
      <Panel title={monthLabel ? "Kalender absensi · " + monthLabel : "Kalender absensi"}>
        <Result query={calendarQuery}>{monthly.data && <Calendar data={monthly.data.data} />}</Result>
      </Panel>
    </Grid>
    <Grid layout="pair">
      <Panel title="Absensi terakhir">
        <Result query={history}>{history.data && <Preview columns={["Tanggal", "Masuk", "Keluar", "Status"]}
          empty="Belum ada catatan absensi." rows={history.data.data.data.map(record => ({
            id: record.id, cells: [dateLabel(record.attendance_date), ...attendanceCells(record)],
          }))} />}</Result>
      </Panel>
      <Panel title="Riwayat laporan harian">
        <Result query={reports}>{reports.data && <Reports reports={reports.data.data} personal />}</Result>
      </Panel>
    </Grid>
    <RecentCorrections/>
  </div>;
}
