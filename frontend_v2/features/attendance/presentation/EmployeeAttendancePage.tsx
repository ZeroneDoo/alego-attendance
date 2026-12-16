"use client";

import { LoadingRows, LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { useState } from "react";
import AttendanceDetailModal from "./components/AttendanceDetailModal";
import { ChevronLeft, ChevronRight, CheckCircle2, Clock, LogIn, LogOut } from "lucide-react";
import type { AttendanceRecord } from "../data/types/attendance.type";
import { useAttendanceCalendar, useMyAttendance, useTodayAttendance } from "./hooks/useAttendances";
import { actionFor, clock, dateLabel, monthGrid, summary } from "./attendance";
import AttendanceCapture from "./components/AttendanceCapture";
import { useDayChange } from "./hooks/useDayChange";
import { Failure, primary, secondary } from "./components/AttendanceDialog";

const card = "rounded-2xl border border-slate-200 bg-white shadow-sm";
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
  const [selected, select] = useState("");
  const month = selected || currentMonth;
  const grid = monthGrid(month);
  const query = useAttendanceCalendar(month);
  const data = query.data?.data;
  const caption = new Date(month + "-01T00:00:00+07:00").toLocaleDateString("id-ID",
    { month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
  const totals = data && summary(data.attendances);
  const byDate = new Map(data?.attendances.map(r => [r.attendance_date, r]));

  return <section aria-label="Kalender absensi" className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-semibold text-slate-900" aria-live="polite">{caption}</h2>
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
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {["Total hadir", "Selesai", "Belum check-out"].map((label, i) => {
            const Icon = [LogIn, CheckCircle2, Clock][i];
            return <div key={label} className={card + " flex min-w-0 flex-col-reverse items-start justify-between gap-2 p-2 sm:flex-row sm:items-center sm:p-4"}>
              <div className="flex h-full flex-col justify-between">
                <span className="text-xs font-medium text-slate-500">{label}</span>
                <strong className="mt-1 text-xl text-slate-900 sm:text-2xl">{totals[i]}</strong>
              </div>
              <Icon aria-hidden className={"shrink-0 rounded-lg p-1.5 " + [
                "bg-emerald-50 text-emerald-700", "bg-blue-50 text-blue-700", "bg-amber-50 text-amber-800",
              ][i]} size={30}/>
            </div>;
          })}
        </div>
        <div className={"grid grid-cols-7 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 text-xs"}>
          {weekdays.map(day => <div key={day} className="bg-slate-50 py-3 text-center font-semibold uppercase tracking-wider text-slate-500">
            <span className="sm:hidden">{day.slice(0, 3)}</span><span className="hidden sm:inline">{day}</span>
          </div>)}
          {Array.from({ length: Math.ceil((grid.start + grid.days) / 7) * 7 }, (_, index) => {
            const n = index - grid.start + 1;
            if (n < 1 || n > grid.days) return <div key={index} className="bg-slate-50"/>;
            const date = month + "-" + String(n).padStart(2, "0");
            const record = byDate.get(date);
            const current = data.today === date;
            const future = date > data.today;
            const cell = "flex min-h-16 flex-col items-center gap-1 p-1.5 sm:min-h-24 sm:items-start sm:p-2 " +
              (current ? "bg-emerald-50 font-bold text-emerald-800 ring-2 ring-inset ring-emerald-600 " : future ? "bg-slate-50 text-slate-400 " : "bg-white text-slate-700 ");
            const number = <span className="font-semibold" aria-current={current ? "date" : undefined}>{n}</span>;
            if (!record) return <div key={date} className={cell}>{number}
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
              <span className="hidden text-[11px] lg:inline">{clock(record.check_in_at)} – {clock(record.check_out_at)}</span>
            </button>;
          })}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <span className="flex items-center gap-1"><CheckCircle2 size={14}/> Selesai</span>
          <span className="flex items-center gap-1"><Clock size={14}/> Belum check-out</span>
          <span>Tanpa ikon: tidak ada catatan</span>
        </div>
      </>}
  </section>;
}

function History({ open }: OpenDetail) {
  const [page, setPage] = useState(1);
  const query = useMyAttendance({ page, per_page: 10 });
  const history = query.data?.data;
  return <section className={card + " p-4 sm:p-5"}>
    <h2 className="mb-2 border-b border-slate-100 pb-3 font-semibold text-slate-900">Riwayat absensi</h2>
    {query.isError ? <Failure error={query.error} retry={() => void query.refetch()}/> :
      query.isLoading ? <LoadingRows label="Memuat riwayat…" count={5} /> :
      !history ? <p role="status">Data belum tersedia.</p> : <>
        {!history.data.length && <p className="text-sm text-slate-500">Belum ada catatan absensi.</p>}
        {history.data.map(r => <button key={r.id} onClick={() => open(r.id)}
          className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 border-t border-slate-100 py-3 text-left text-sm hover:text-emerald-700">
          <span>{dateLabel(r.attendance_date)}<span className="block text-xs text-slate-500">{clock(r.check_in_at)} – {clock(r.check_out_at)} WIB</span></span>
          <span className="flex items-center gap-1 text-xs">{status(r)} <ChevronRight size={16}/></span>
        </button>)}
        {history.last_page > 1 && <div className="flex items-center justify-end gap-3 text-sm">
          <button className={secondary} disabled={page === 1} aria-label="Halaman sebelumnya" onClick={() => setPage(page - 1)}><ChevronLeft size={16}/></button>
          {page} / {history.last_page}
          <button className={secondary} disabled={page >= history.last_page} aria-label="Halaman berikutnya" onClick={() => setPage(page + 1)}><ChevronRight size={16}/></button>
        </div>}
      </>}
  </section>;
}

export default function EmployeeAttendancePage() {
  const today = useTodayAttendance();
  useDayChange(today.data?.data.date);
  const data = today.data?.data;
  const record = data?.attendance;
  const action = actionFor(data);
  const [capture, setCapture] = useState<{ action: "check-in" | "check-out"; date: string }>();
  const [detail, setDetail] = useState<number>();
  const [notice, setNotice] = useState("");
  return <div className="flex min-w-0 flex-col gap-5 text-slate-700">
    <header>
      <h1 className="text-lg md:text-2xl font-bold text-slate-900 tracking-tight">Absensi Saya</h1>
      <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">Pantau riwayat kehadiran bulanan dan lakukan presensi harian.</p>
    </header>
    <section className={card + " flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5"}>
      {today.isError ? <Failure error={today.error} retry={() => void today.refetch()}/> :
        today.isLoading ? <LoadingRows label="Memuat absensi hari ini…" count={3} /> :
        today.isPending ? <p role="status">Data belum tersedia.</p> :
        !data?.date || (!action && record?.status !== "completed") ? <p role="alert">Data hari ini tidak tersedia.</p> : <>
          <div><h2 className="font-semibold">Hari ini · {dateLabel(data.date)}</h2>
            <p className="mt-1 text-sm text-emerald-700">{record ? status(record) : "Belum check-in"}</p></div>
          <div className="flex gap-6 text-xs text-slate-500">
            <div>Check-in (WIB)<strong className="block text-lg text-slate-900">{clock(record?.check_in_at)}</strong></div>
            <div>Check-out (WIB)<strong className="block text-lg text-slate-900">{clock(record?.check_out_at)}</strong></div>
          </div>
          {action && <button className={primary} onClick={() => { setNotice(""); setCapture({ action, date: data.date }); }}>
            {action === "check-in" ? <><LogIn size={16}/>Check-in</> : <><LogOut size={16}/>Check-out</>}
          </button>}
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
