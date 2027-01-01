"use client";

import { NativeSelect as Select } from "@/components/ui/native-select";
import { Skeleton, LoadingRegion, TableSkeleton } from "@/components/ui/Skeleton";
import Summary from "./components/AttendanceSummary";
import { useContext, useState } from "react";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { LeaveBadge } from "@/features/leave/presentation/LeaveBadge";
import { CalendarPlus, CalendarOff, LogIn, LogOut, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import MonitoringFilters, { field } from "@/features/shared/presentation/MonitoringFilters";
import { primary } from "@/components/ui/button";
import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import type { AttendanceMonitoring } from "../data/types/attendance.type";
import { useAttendanceMonitoring } from "./hooks/useAttendances";
import { useDayChange } from "./hooks/useDayChange";
import { clock, dateLabel } from "./attendance";
import { cellLabel, initialFilters, monday, monitoringParams,
  shiftDate, updateFilters, type Filters } from "./monitoring";
import { Failure, secondary } from "./components/AttendanceDialog";
import CorrectionModal, { Origin } from "@/features/correction/presentation/CorrectionModal";
import AttendanceDetailModal from "./components/AttendanceDetailModal";

const card = "panel";
const weekdays = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

function Matrix({ data, selected, select, open, manual }: {
  data: AttendanceMonitoring; selected: string; select: (date: string) => void; manual?: (employee:{id:number;user:{name:string}},date:string)=>void; open: (id: number) => void;
}) {
  return <div tabIndex={0} role="region" aria-label="Matriks absensi mingguan" className="relative overflow-x-auto border-t border-border">
    <table className="w-full min-w-[990px] table-fixed text-left text-xs">
      <caption className="sr-only">Absensi mingguan dalam WIB. Pilih tanggal untuk melihat ringkasan harian.</caption>
      <thead className="border-b border-border bg-background text-slate-600">
        <tr>
          <th scope="col" className="sticky left-0 z-10 w-28 bg-background px-3 sm:w-44">Karyawan</th>
          {data.summary.map(({ date }, index) => <th key={date} scope="col">
            <button aria-pressed={date === selected} aria-current={date === data.today ? "date" : undefined}
              className={"w-full cursor-pointer rounded-lg px-2 py-3 text-left hover:bg-emerald-100 " +
                (date === selected ? "bg-pale-green text-primary-dark ring-1 ring-inset ring-emerald-200" : "")} onClick={() => select(date)}>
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
          <th scope="row" className="sticky left-0 bg-white px-3 py-3 text-label font-medium wrap-anywhere text-foreground">
            {employee.user.name}
            <span className="mt-1 block text-xs font-normal text-slate-500">{employee.employee_code || "—"} · {employee.division?.name || "Tanpa divisi"}</span>
            {!employee.user.is_active && <span className="font-normal text-slate-600">Nonaktif</span>}
          </th>
          {data.summary.map(({ date, holiday, effective_working_day }) => {
            const record = records.get(date);
            const future = date > data.today;
            const state = cellLabel(record, future);
            const complete = record?.status === "completed";
            const leave = employee.leaves?.[date];
            return <td key={date} className={"border-l border-slate-100 p-1 " + (future ? "bg-slate-50" : "")}>
              {leave ? <LeaveBadge category={leave}/> : record ? <button onClick={() => open(record.id)}
                aria-label={[employee.user.name, dateLabel(date), state, clock(record.check_in_at), clock(record.check_out_at)].join(", ")}
                className={"w-full cursor-pointer rounded-control px-2 py-2 text-left hover:ring-1 hover:ring-inset focus-visible:ring-2 " +
                  (complete ? "bg-blue-50 text-blue-800" : "bg-pale-green text-primary-dark")}>
                <span className="flex items-center gap-1 text-emerald-700"><LogIn size={13}/>Masuk {clock(record.check_in_at)}</span>
                {record.check_out_at ? <span className="flex items-center gap-1 text-blue-700"><LogOut size={13}/>Keluar {clock(record.check_out_at)}</span> : <span>Belum keluar</span>}
                <Origin record={record}/>
              </button> : <button type="button" disabled={!manual || future || !employee.user.is_active}
                aria-label={manual ? "Catat manual "+employee.user.name+" "+date : undefined} onClick={()=>manual?.(employee,date)}
                className="w-full rounded-control py-2 enabled:cursor-pointer enabled:hover:bg-pale-green">{holiday ? <span title={holiday} className="flex items-center gap-1 rounded-control bg-gray-100 p-2 text-gray-700"><CalendarOff size={14}/>Hari libur</span> :
                <span className="flex items-center gap-1 px-1 text-slate-500"><Clock size={13}/>{future ? "Mendatang" : effective_working_day === false ? "Nonkerja" : effective_working_day == null ? "Tanpa catatan" : "Belum check-in"}</span>}</button>}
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
  const canCorrect = useContext(CurrentUser)?.role === "admin";
  const { press } = usePatterns();
  const [selected, setSelected] = useState("");
  const date = selected || today;
  const [filters, setFilters] = useState(initialFilters);
  const [manual,setManual] = useState<{date:string;employee?:{id:number;user:{name:string}}}>();
  const [detail, setDetail] = useState<number>();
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
    {query.isLoading && <SummaryLoading />}
    {day && <Summary day={day} />}
    <section className="panel relative min-w-0 overflow-hidden">
      <MonitoringFilters filters={filters} filter={filter} reset={() => { setFilters(initialFilters); setSelected(""); }}
        date={<label className="min-w-0 max-sm:w-full">
          <span className="sr-only">Tanggal ringkasan</span>
          <input type="date" className={field + " max-sm:w-full"} value={date} min="1000-01-06" max="9999-12-26"
            onChange={e => { if (e.target.value && e.target.validity.valid) select(e.target.value); }}/>
        </label>} />
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <button aria-label="Minggu sebelumnya" className={secondary} disabled={first < "1000-01-08"}
            onClick={() => select(shiftDate(date, -7))}><ChevronLeft size={16}/></button>
          <button className={secondary} onClick={() => select(today)}>Minggu ini</button>
          <button aria-label="Minggu berikutnya" className={secondary} disabled={first > "9999-12-18"}
            onClick={() => select(shiftDate(date, 7))}><ChevronRight size={16}/></button>
        </div>
        <span className="text-xs font-medium sm:text-sm">{dateLabel(first)} – {dateLabel(shiftDate(first, 6))}</span>
        {canCorrect && <motion.button {...press} className={primary+" max-sm:w-full"} onClick={()=>setManual({date})}>
          <CalendarPlus size={16}/>Catat Manual
        </motion.button>}
      </div>
      {query.isError ? <Failure error={query.error} retry={() => void query.refetch()}/> :
        query.isLoading ? <TableSkeleton columns={8} label="Memuat absensi…" /> :
        !data || !page || !day || data.summary.length !== 7 ? <p role="alert">Data mingguan tidak tersedia.</p> :
          <>
            {page.data.length ? <Matrix data={data} selected={date} select={select} manual={canCorrect ? (employee,date)=>setManual({employee,date}) : undefined} open={setDetail}/> :
              <div role="status" className="p-5 text-sm">{page.current_page > page.last_page ?
                <button className={secondary} onClick={() => filter({})}>Kembali ke halaman pertama</button> :
                "Tidak ada karyawan sesuai filter."}</div>}
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-background p-3 text-xs">
              <span>{page.total} karyawan · Waktu WIB · — Tanpa catatan</span>
              <label>Baris <Select className={field} value={filters.per_page} onChange={e => filter({ per_page: Number(e.target.value) })}>
                {[10, 25, 50].map(n => <option key={n}>{n}</option>)}
              </Select></label>
              <div className="flex items-center gap-2">
                <button className={secondary} aria-label="Halaman sebelumnya" disabled={page.current_page <= 1}
                  onClick={() => filter({ page: page.current_page - 1 })}><ChevronLeft size={16}/></button>
                Halaman {page.current_page} dari {page.last_page}
                <button className={secondary} aria-label="Halaman berikutnya" disabled={page.current_page >= page.last_page}
                  onClick={() => filter({ page: page.current_page + 1 })}><ChevronRight size={16}/></button>
              </div>
            </footer>
          </>}
    </section>
    {canCorrect && manual && <CorrectionModal {...manual} close={()=>setManual(undefined)}/>}
    {detail && <AttendanceDetailModal admin id={detail} close={() => setDetail(undefined)}/>}
  </>;
}

export default function AdminAttendancePage() {
  const server = useAttendanceMonitoring({ per_page: 1 });
  useDayChange(server.data?.data.today);
  const today = server.data?.data.today;
  return <div className="flex min-w-0 flex-col gap-4">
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
