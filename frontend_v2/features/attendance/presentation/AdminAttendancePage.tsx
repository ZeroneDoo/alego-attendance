"use client";

import { Skeleton, LoadingRegion, TableSkeleton } from "@/components/ui/Skeleton";
import Summary from "./components/AttendanceSummary";
import { useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { useDivisions } from "@/features/division/presentation/hooks/useDivisions";
import EmployeePicker from "@/features/shared/presentation/EmployeePicker";
import type { AttendanceMonitoring } from "../data/types/attendance.type";
import { useAttendanceMonitoring } from "./hooks/useAttendances";
import { useDayChange } from "./hooks/useDayChange";
import { clock, dateLabel } from "./attendance";
import { cellLabel, initialFilters, monday, monitoringParams,
  shiftDate, updateFilters, type Filters } from "./monitoring";
import { Failure, secondary } from "./components/AttendanceDialog";
import AttendanceDetailModal from "./components/AttendanceDetailModal";

const card = "rounded-2xl border border-slate-200 bg-white shadow-sm";
const field = "min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 shadow-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";
const weekdays = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

function Matrix({ data, selected, select, open }: {
  data: AttendanceMonitoring; selected: string; select: (date: string) => void; open: (id: number) => void;
}) {
  return <div tabIndex={0} role="region" aria-label="Matriks absensi mingguan" className="overflow-x-auto rounded-t-2xl">
    <table className="w-full min-w-[914px] table-fixed text-left text-xs">
      <caption className="sr-only">Absensi mingguan dalam WIB. Pilih tanggal untuk melihat ringkasan harian.</caption>
      <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium uppercase tracking-wider text-slate-500">
        <tr>
          <th scope="col" className="sticky left-0 z-10 w-32 bg-slate-50 px-3 sm:w-48">Karyawan</th>
          {data.summary.map(({ date }, index) => <th key={date} scope="col">
            <button aria-pressed={date === selected} aria-current={date === data.today ? "date" : undefined}
              className={"w-full cursor-pointer rounded-lg px-2 py-3 text-left hover:bg-emerald-100 " +
                (date === selected ? "bg-emerald-50 text-emerald-800" : "")} onClick={() => select(date)}>
              {weekdays[index]}<span className="block font-normal">{date.slice(8)} / {date.slice(5, 7)}
                {date === data.today && <strong className="block">Hari ini</strong>}</span>
              {date > data.today && <span className="block text-[11px] font-normal">Mendatang</span>}
            </button>
          </th>)}
        </tr>
      </thead>
      <tbody>{data.employees.data.map(employee => {
        const records = new Map(employee.attendances.map(record => [record.attendance_date, record]));
        return <tr key={employee.id} className="border-t border-slate-100 transition-colors hover:bg-slate-50/60">
          <th scope="row" className="sticky left-0 bg-white px-3 py-4 wrap-anywhere text-slate-900">
            {employee.user.name}
            <span className="mt-1 block font-normal text-slate-500">{employee.employee_code || "—"} · {employee.division?.name || "Tanpa divisi"}</span>
            {!employee.user.is_active && <span className="font-normal text-slate-600">Nonaktif</span>}
          </th>
          {data.summary.map(({ date }) => {
            const record = records.get(date);
            const future = date > data.today;
            const state = cellLabel(record, future);
            const complete = record?.status === "completed";
            const Icon = complete ? CheckCircle2 : Clock;
            return <td key={date} className={"border-l border-slate-100 p-1 " + (future ? "bg-slate-50" : "")}>
              {record ? <button onClick={() => open(record.id)}
                aria-label={[employee.user.name, dateLabel(date), state, clock(record.check_in_at), clock(record.check_out_at)].join(", ")}
                className="w-full cursor-pointer rounded-lg px-1 py-2 text-left hover:bg-emerald-50 focus-visible:ring-2">
                <span className={"mb-1 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium " + (complete ? "bg-blue-50 text-blue-700" : "bg-amber-50 text-amber-800")}>
                  <Icon size={13}/>{state}
                </span>
                <span className="whitespace-nowrap tabular-nums">{clock(record.check_in_at)} – {clock(record.check_out_at)}</span>
              </button> : <span className="px-2 text-slate-500">{!future && <span aria-hidden>—</span>}<span className="sr-only">{state}</span></span>}
            </td>;
          })}
        </tr>;
      })}</tbody>
    </table>
  </div>;
}

function SummaryLoading() {
  return <LoadingRegion label="Memuat ringkasan absensi" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 rounded-2xl" />)}
  </LoadingRegion>;
}

function Monitoring({ today }: { today: string }) {
  const [selected, setSelected] = useState("");
  const date = selected || today;
  const [filters, setFilters] = useState(initialFilters);
  const [picker, setPicker] = useState(false);
  const [name, setName] = useState("");
  const [detail, setDetail] = useState<number>();
  const divisions = useDivisions({ status: "all", per_page: 20 });
  const query = useAttendanceMonitoring(monitoringParams(filters, date));
  const data = query.data?.data;
  const day = data?.summary.find(d => d.date === date);
  const page = data?.employees;
  const first = monday(date);
  function filter(changes: Partial<Filters>) {
    setFilters(previous => updateFilters(previous, changes));
  }
  function select(value: string) {
    if (monday(value) !== first) filter({});
    setSelected(value === today ? "" : value);
  }

  return <>
    <section className={card + " flex flex-wrap items-center justify-between gap-3 p-4"}>
      <div className="flex flex-wrap items-center gap-2">
        <button aria-label="Minggu sebelumnya" className={secondary} disabled={first < "1000-01-08"}
          onClick={() => select(shiftDate(date, -7))}><ChevronLeft size={16}/></button>
        <button className={secondary} onClick={() => select(today)}>Minggu ini</button>
        <button aria-label="Minggu berikutnya" className={secondary} disabled={first > "9999-12-18"}
          onClick={() => select(shiftDate(date, 7))}><ChevronRight size={16}/></button>
      </div>
      <span className="text-xs font-medium sm:text-sm">{dateLabel(first)} – {dateLabel(shiftDate(first, 6))}</span>
      <label className="flex flex-wrap items-center gap-2 text-xs">Tanggal ringkasan
        <input type="date" className={field} value={date} min="1000-01-06" max="9999-12-26"
          onChange={e => { if (e.target.value && e.target.validity.valid) select(e.target.value); }}/>
      </label>
    </section>
    {query.isLoading && <SummaryLoading />}
    {!query.isError && day && <Summary day={day}/>}
    <section className={card + " grid gap-3 p-4 min-[380px]:grid-cols-2 xl:grid-cols-4"}>
      <button aria-label="Pilih karyawan" className={secondary + " min-w-0"} onClick={() => setPicker(true)}>
        <span className="truncate">{filters.employee_id ? name : "Cari karyawan"}</span>
      </button>
      {divisions.isLoading ? <LoadingRegion label="Memuat divisi…"><Skeleton className="h-10" /></LoadingRegion> :
      <select aria-label="Divisi" className={field} disabled={divisions.isPending} value={filters.division_id ?? ""}
        onChange={e => filter({ division_id: Number(e.target.value) || undefined })}>
        <option value="">Semua divisi</option>
        {divisions.data?.pages.flatMap(p => p.data.data).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>}
      <select aria-label="Status akun" className={field} value={filters.account_status}
        onChange={e => filter({ account_status: e.target.value === "all" ? "all" : "active" })}>
        <option value="active">Akun aktif</option><option value="all">Semua status akun</option>
      </select>
      <button className={secondary} onClick={() => { setFilters(initialFilters); setSelected(""); }}>Atur ulang</button>
      {divisions.hasNextPage && <button className={secondary} disabled={divisions.isFetchingNextPage}
        onClick={() => void divisions.fetchNextPage()}>Muat divisi lainnya</button>}
      {divisions.isError && <Failure error={divisions.error} retry={() => void divisions.refetch()}/>}
    </section>
    {query.isError ? <Failure error={query.error} retry={() => void query.refetch()}/> :
      query.isLoading ? <TableSkeleton columns={8} label="Memuat absensi…" /> :
      !data || !page || !day || data.summary.length !== 7 ? <p role="alert">Data mingguan tidak tersedia.</p> :
        <section className={card + " min-w-0"}>
          {page.data.length ? <Matrix data={data} selected={date} select={select} open={setDetail}/> :
            <div role="status" className="p-5 text-sm">{page.current_page > page.last_page ?
              <button className={secondary} onClick={() => filter({})}>Kembali ke halaman pertama</button> :
              "Tidak ada karyawan sesuai filter."}</div>}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 p-4 text-xs">
            <span>{page.total} karyawan · Waktu WIB · — Tanpa catatan</span>
            <label>Baris <select className={field} value={filters.per_page} onChange={e => filter({ per_page: Number(e.target.value) })}>
              {[10, 25, 50].map(n => <option key={n}>{n}</option>)}
            </select></label>
            <div className="flex items-center gap-2">
              <button className={secondary} aria-label="Halaman sebelumnya" disabled={page.current_page <= 1}
                onClick={() => filter({ page: page.current_page - 1 })}><ChevronLeft size={16}/></button>
              Halaman {page.current_page} dari {page.last_page}
              <button className={secondary} aria-label="Halaman berikutnya" disabled={page.current_page >= page.last_page}
                onClick={() => filter({ page: page.current_page + 1 })}><ChevronRight size={16}/></button>
            </div>
          </footer>
        </section>}
    {picker && <EmployeePicker filters={filters} close={() => setPicker(false)} choose={(label, id) => {
      filter({ employee_id: id }); setName(label); setPicker(false);
    }}/>}
    {detail && <AttendanceDetailModal admin id={detail} close={() => setDetail(undefined)}/>}
  </>;
}

export default function AdminAttendancePage() {
  const server = useAttendanceMonitoring({ per_page: 1 });
  useDayChange(server.data?.data.today);
  const today = server.data?.data.today;
  return <div className="flex min-w-0 flex-col gap-5 text-slate-700">
    <header>
      <h1 className="text-lg md:text-2xl font-bold text-slate-900 tracking-tight">Absensi Karyawan</h1>
      <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">Pantau kehadiran harian dan riwayat absensi mingguan.</p>
    </header>
    {server.isError ? <Failure error={server.error} retry={() => void server.refetch()}/> :
      today ? <Monitoring today={today}/> : server.isLoading ? <>
        <LoadingRegion label="Memuat tanggal hari ini…" className={card + " flex flex-wrap justify-between gap-3 p-4"}>
          <Skeleton className="h-10 w-44" /><Skeleton className="h-10 w-48" />
        </LoadingRegion>
        <SummaryLoading />
        <LoadingRegion label="Memuat filter" className={card + " grid gap-3 p-4 min-[380px]:grid-cols-2 xl:grid-cols-4"}>
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-10" />)}
        </LoadingRegion>
        <TableSkeleton columns={8} label="Memuat absensi…" />
      </> : <p role="alert">Tanggal hari ini tidak tersedia.</p>}
  </div>;
}
