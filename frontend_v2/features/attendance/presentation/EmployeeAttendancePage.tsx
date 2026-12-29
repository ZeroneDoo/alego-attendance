"use client";

import { calendarLabel } from "@/features/dashboard/presentation/attendanceDashboard";
import { LeaveBadge } from "@/features/leave/presentation/LeaveBadge";

import { LoadingRows, LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import StatCard from "@/features/dashboard/presentation/components/StatCard";
import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import { useState } from "react";
import AttendanceDetailModal from "./components/AttendanceDetailModal";
import { ChevronLeft, ChevronRight, CheckCircle2, Clock, LogIn, LogOut, MapPin } from "lucide-react";
import type { AttendanceRecord } from "../data/types/attendance.type";
import { useAttendanceCalendar, useMyAttendance, useTodayAttendance } from "./hooks/useAttendances";
import { Origin } from "@/features/correction/presentation/CorrectionModal";
import { actionFor, clock, dateLabel, monthGrid, summary } from "./attendance";
import AttendanceCapture from "./components/AttendanceCapture";
import { useDayChange } from "./hooks/useDayChange";
import { Failure, primary, secondary } from "./components/AttendanceDialog";

const card = "panel relative";
const weekdays = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

function status(record: AttendanceRecord) {
  return record.status === "completed" ? "Selesai" : "Belum check-out";
}

type OpenDetail = { open: (id: number) => void };

function CalendarLoading() {
  return <LoadingRegion label="Memuat kalender…" className="space-y-4">
    <div className="grid grid-cols-3 gap-2 sm:gap-4">
      {[1, 2, 3].map(i => <Skeleton key={i} className="h-28 sm:h-20" />)}
    </div>
    <div className="grid grid-cols-7 gap-1">
      {Array.from({ length: 35 }, (_, i) => <Skeleton key={i} className="h-12 sm:h-16" />)}
    </div>
  </LoadingRegion>;
}

function Calendar({ currentMonth, open }: { currentMonth: string } & OpenDetail) {
  const { stagger, item } = usePatterns();
  const [selected, select] = useState("");
  const month = selected || currentMonth;
  const grid = monthGrid(month);
  const query = useAttendanceCalendar(month);
  const data = query.data?.data;
  const caption = new Date(month + "-01T00:00:00+07:00").toLocaleDateString("id-ID",
    { month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
  const totals = data && summary(data.attendances);
  const byDate = new Map(data?.attendances.map(r => [r.attendance_date, r]));

  return <section aria-label="Kalender absensi" className="relative space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-section font-semibold" aria-live="polite">{caption}</h2>
      <div className="flex items-center gap-1">
        <button className={secondary} aria-label="Bulan sebelumnya" disabled={month === "1000-01"}
          onClick={() => select(monthGrid(month, -1).key)}><ChevronLeft size={18}/></button>
        <button className={secondary} onClick={() => select("")}>Bulan ini</button>
        <button className={secondary} aria-label="Bulan berikutnya" disabled={month === "9999-12"}
          onClick={() => select(monthGrid(month, 1).key)}><ChevronRight size={18}/></button>
      </div>
    </div>
    {query.isError ? <Failure error={query.error} retry={() => void query.refetch()}/> :
      query.isLoading ? <CalendarLoading /> :
      !data || !totals ? <p role="status">Kalender belum tersedia.</p> : <>
        <motion.div {...stagger} className="grid gap-2 min-[480px]:grid-cols-3 sm:gap-4">
          {(["Total hadir", "Selesai", "Belum check-out"] as const).map((title, i) =>
            <motion.div key={title} variants={item} custom={i}>
              <StatCard compact title={title} icon={[LogIn, CheckCircle2, Clock][i]} value={totals[i]}
                tone={i === 0 ? "emerald" : i === 1 ? "blue" : "amber"} />
            </motion.div>)}
        </motion.div>
        <div className="panel grid grid-cols-7 gap-1 p-2 text-xs sm:gap-2 sm:p-4">
          {weekdays.map(day => <div key={day} className="py-2 text-center font-medium text-muted">
            <span className="sm:hidden">{day.slice(0, 3)}</span><span className="hidden sm:inline">{day}</span>
          </div>)}
          {Array.from({ length: Math.ceil((grid.start + grid.days) / 7) * 7 }, (_, index) => {
            const n = index - grid.start + 1;
            if (n < 1 || n > grid.days) return <div key={index} className="rounded-control"/>;
            const date = month + "-" + String(n).padStart(2, "0");
            const record = byDate.get(date);
            const current = data.today === date;
            const future = date > data.today;
            const cell = "flex min-h-14 flex-col items-center gap-1 rounded-control border p-1 sm:min-h-20 sm:items-start sm:p-2 " +
              (current ? "border-transparent bg-emerald-50 font-bold text-emerald-800 ring-2 ring-inset ring-emerald-600 " : future ? "border-transparent bg-background text-muted " : record ? "border-transparent bg-slate-50 text-foreground " : "border-border text-slate-600 ");
            const number = <span className="font-semibold" aria-current={current ? "date" : undefined}>{n}</span>;
            if (!record) return <div key={date} className={cell}>{number}
              <span aria-hidden className="text-muted">{future ? "···" : "—"}</span>
              <span className="sr-only">{future ? "Tanggal mendatang" : "Tanpa catatan"}</span></div>;
            const complete = record.status === "completed";
            const Icon = complete ? CheckCircle2 : Clock;
            return <button key={date} onClick={() => open(record.id)} aria-label={dateLabel(date) + ", " + status(record)}
              className={cell + " cursor-pointer hover:bg-emerald-50 focus-visible:ring-2 focus-visible:ring-inset"}>
              {number}
              <span className={"flex items-center gap-1 rounded-md p-1 text-[11px] " +
                (complete ? "bg-blue-50 text-blue-800" : "bg-amber-50 text-amber-900")}>
                <Icon size={14}/><span className="hidden xl:inline">{complete ? "Selesai" : "Masuk"}</span>
              </span>
              <span className="hidden text-[11px] lg:inline">{clock(record.check_in_at)}{record.check_out_at && " – " + clock(record.check_out_at)}</span>
            </button>;
          })}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <span className="flex items-center gap-1"><CheckCircle2 size={14}/> Selesai</span>
          <span className="flex items-center gap-1"><Clock size={14}/> Belum check-out</span>
          <span>— Tanpa catatan · ··· Mendatang</span>
        </div>
      </>}
  </section>;
}

function History({ open }: OpenDetail) {
  const [page, setPage] = useState(1);
  const query = useMyAttendance({ page, per_page: 10 });
  const history = query.data?.data;
  return <section className={card + " p-4 sm:p-5"}>
    <h2 className="mb-2 text-section font-semibold">Riwayat absensi</h2>
    {query.isError ? <Failure error={query.error} retry={() => void query.refetch()}/> :
      query.isLoading ? <LoadingRows label="Memuat riwayat…" count={5} /> :
      !history ? <p role="status">Data belum tersedia.</p> : <>
        {!history.data.length && <p className="text-sm text-slate-500">Belum ada catatan absensi.</p>}
        {history.data.map(r => <button key={r.id} onClick={() => open(r.id)}
          className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 border-t border-slate-100 py-3 text-left text-sm hover:text-emerald-700">
          <span>{dateLabel(r.attendance_date)}<Origin record={r}/><span className="block text-xs text-slate-500">{clock(r.check_in_at)}{r.check_out_at && " – " + clock(r.check_out_at)} WIB</span></span>
          <span className={"badge gap-1 " + (r.status === "completed" ? "bg-blue-50 text-blue-800" : "bg-amber-50 text-amber-900")}>{status(r)} <ChevronRight size={16}/></span>
          {(r.check_in_address || r.check_out_address) && <span className="flex w-full min-w-0 gap-2 text-xs text-slate-600">
            <MapPin size={15} className="shrink-0" aria-hidden/>
            <span className="min-w-0">
              {r.check_in_address && <span className="block truncate">{r.check_in_address === r.check_out_address ? "Masuk dan pulang" : "Masuk"} · {r.check_in_address}</span>}
              {r.check_out_address && r.check_out_address !== r.check_in_address && <span className="block truncate">Pulang · {r.check_out_address}</span>}
            </span>
          </span>}
        </button>)}
        {history.data.some(r => r.check_in_address || r.check_out_address) &&
          <a className="text-xs text-slate-600 underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>}
        {history.last_page > 1 && <div className="flex items-center justify-end gap-3 text-sm">
          <button className={secondary} disabled={page === 1} aria-label="Halaman sebelumnya" onClick={() => setPage(page - 1)}><ChevronLeft size={16}/></button>
          {page} / {history.last_page}
          <button className={secondary} disabled={page >= history.last_page} aria-label="Halaman berikutnya" onClick={() => setPage(page + 1)}><ChevronRight size={16}/></button>
        </div>}
      </>}
  </section>;
}

export default function EmployeeAttendancePage() {
  const { press } = usePatterns();
  const today = useTodayAttendance();
  useDayChange(today.data?.data.date);
  const data = today.data?.data;
  const record = data?.attendance;
  const action = actionFor(data);
  const [capture, setCapture] = useState<{ action: "check-in" | "check-out"; date: string }>();
  const [detail, setDetail] = useState<number>();
  const [notice, setNotice] = useState("");
  return <div className="flex min-w-0 flex-col gap-4">
    <section className={card + " flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5"}>
      {data?.date && <p className="w-full text-sm font-medium text-primary-dark">{dateLabel(data.date)} · WIB</p>}
      {today.isError ? <Failure error={today.error} retry={() => void today.refetch()}/> :
        today.isLoading ? <LoadingRows label="Memuat absensi hari ini…" count={3} /> :
        today.isPending ? <p role="status">Data belum tersedia.</p> :
        data?.leave ? <div className="space-y-2"><h2 className="text-section font-semibold">Absensi hari ini</h2><LeaveBadge category={data.leave}/><p className="text-sm text-muted">Check-in tidak tersedia selama izin aktif. Lihat riwayat izin untuk detail.</p></div> :
        !data?.date || (!action && record?.status !== "completed") ? <p role="alert">Data hari ini tidak tersedia.</p> : <>
          <div><h2 className="text-section font-semibold">Absensi hari ini</h2>{record && <Origin record={record}/>}{data && <p className="text-xs text-muted">{calendarLabel(data.calendar.effective_working_day,data.calendar.holiday_name)}</p>}
            <p className={"badge mt-1 " + (!record ? "bg-background text-slate-600" : record.status === "completed" ? "bg-blue-50 text-blue-800" : "bg-amber-50 text-amber-900")}>{record ? status(record) : "Belum check-in"}</p></div>
          <div className="flex flex-wrap gap-6 text-xs text-muted">
            <div>Check-in (WIB)<strong className="block text-2xl font-semibold tabular-nums text-foreground">{clock(record?.check_in_at)}</strong></div>
            <div>Check-out (WIB)<strong className="block text-2xl font-semibold tabular-nums text-foreground">{clock(record?.check_out_at)}</strong></div>
          </div>
          {action && <motion.button {...press} className={primary + " max-sm:w-full"} onClick={() => { setNotice(""); setCapture({ action, date: data.date }); }}>
            {action === "check-in" ? <><LogIn size={16}/>Check-in</> : <><LogOut size={16}/>Check-out</>}
          </motion.button>}
        </>}
    </section>
    {notice && <p role="status" className="text-sm text-emerald-700">{notice}</p>}
    {today.isLoading && <CalendarLoading />}
    {data?.date && !today.isError && <Calendar currentMonth={data.date.slice(0, 7)} open={setDetail}/>}
    <History open={setDetail}/>
    {detail && <AttendanceDetailModal id={detail} close={() => setDetail(undefined)}/>}
    {capture && <AttendanceCapture {...capture} close={() => setCapture(undefined)} done={() => {
      setNotice(capture.action === "check-in" ? "Check-in berhasil." : "Check-out berhasil.");
      setCapture(undefined);
    }}/>}
  </div>;
}
