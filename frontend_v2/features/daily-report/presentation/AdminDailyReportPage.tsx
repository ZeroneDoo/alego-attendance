"use client";

import { useState } from "react";
import { Button, secondary } from "@/components/ui/Button";
import { Failure } from "@/components/ui/Failure";
import { TableSkeleton } from "@/components/ui/Skeleton";
import EmployeePicker from "@/features/shared/presentation/EmployeePicker";
import { initialFilters, updateFilters, type Filters } from "@/features/attendance/presentation/monitoring";
import { useDivisions } from "@/features/division/presentation/hooks/useDivisions";
import type { MonitoringParams } from "../data/types/daily-report.type";
import { useReportMonitoring } from "./hooks/useReports";
import { labels, statuses } from "./monitoring";
import ReportDetail from "./components/ReportDetail";
import ReportSummary from "./components/ReportSummary";
import { Pagination } from "./components/ReportHistory";

type Selection = Filters & Pick<MonitoringParams, "date" | "status">;
const panel = "min-w-0 rounded-2xl border border-border bg-white p-4 shadow-sm";
const field = "min-w-0 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm shadow-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

export default function AdminDailyReportPage() {
  const [filters, setFilters] = useState<Selection>(initialFilters);
  const [employee, setEmployee] = useState("");
  const [picker, setPicker] = useState(false);
  const [detail, setDetail] = useState<number>();
  const query = useReportMonitoring(filters);
  const divisions = useDivisions({ status: "all", per_page: 20 });
  const data = query.data;
  const today = data?.server_now.slice(0, 10);
  const page = data?.employees;
  function filter(change: Partial<Selection>) {
    setFilters(prev => updateFilters(prev, change));
  }

  return <div className="space-y-5 text-slate-900">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-lg md:text-2xl font-bold text-slate-900 tracking-tight">Laporan Harian</h1>
        <p className="mt-1 text-sm text-slate-600">Pantau laporan karyawan dan berikan catatan pada laporan yang sudah dikirim.</p>
      </div>
      <Button variant="secondary" disabled={query.isFetching} onClick={() => void query.refetch()}>Perbarui</Button>
    </header>
    <section aria-label="Filter laporan" className={panel + " grid gap-3 sm:grid-cols-2 lg:grid-cols-3"}>
      <label className="min-w-0 text-sm">Tanggal WIB
        <input type="date" className={field + " mt-1"} max={today} value={filters.date ?? today ?? ""}
          onChange={e => filter({ date: e.target.value || undefined })} />
      </label>
      <div className="min-w-0 text-sm">Karyawan
        <button aria-label="Pilih karyawan" className={secondary + " mt-1 w-full"} onClick={() => setPicker(true)}>
          <span className="truncate">{filters.employee_id ? employee : "Semua karyawan"}</span>
        </button>
      </div>
      <label className="min-w-0 text-sm">Divisi
        <select className={field + " mt-1"} disabled={divisions.isPending} value={filters.division_id ?? ""}
          onChange={e => filter({ division_id: Number(e.target.value) || undefined })}>
          <option value="">Semua divisi</option>
          {divisions.data?.pages.flatMap(p => p.data.data).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </label>
      <label className="min-w-0 text-sm">Status laporan
        <select className={field + " mt-1"} value={filters.status ?? ""}
          onChange={e => filter({ status: statuses.find(s => s === e.target.value) })}>
          <option value="">Semua status</option>
          {statuses.map(s => <option value={s} key={s}>{labels[s][0]}</option>)}
        </select>
      </label>
      <label className="min-w-0 text-sm">Status akun
        <select className={field + " mt-1"} value={filters.account_status}
          onChange={e => filter({ account_status: e.target.value === "all" ? "all" : "active" })}>
          <option value="active">Akun aktif</option><option value="all">Semua akun</option>
        </select>
      </label>
      <Button variant="secondary" className="self-end" onClick={() => setFilters(initialFilters)}>Atur ulang</Button>
      {divisions.hasNextPage && <Button variant="secondary" disabled={divisions.isFetchingNextPage}
        onClick={() => void divisions.fetchNextPage()}>Muat divisi lainnya</Button>}
      {divisions.isError && <Failure error={divisions.error} retry={() => void divisions.refetch()} />}
    </section>
    {query.isError && <Failure error={query.error} retry={() => void query.refetch()} />}
    {(data || query.isLoading) && <ReportSummary data={data} />}
    {query.isPaused && <p role="status">Periksa koneksi Anda.</p>}
    {query.isLoading && <TableSkeleton label="Memuat laporan karyawan" columns={5} />}
    {page && <section aria-label="Daftar karyawan" className={panel}>
      {!page.data.length ? <p role="status" className="text-sm">Tidak ada karyawan sesuai filter.</p> :
        <div className="overflow-x-auto">
          <table className="block w-full text-left text-sm lg:table">
            <thead className="hidden border-b border-slate-200 bg-slate-50/70 text-xs font-medium uppercase tracking-wider text-slate-500 lg:table-header-group">
              <tr>{["Karyawan", "Divisi", "Status", "Dikirim (WIB)", "Laporan"].map(h =>
                <th scope="col" key={h} className="p-2">{h}</th>)}</tr>
            </thead>
            <tbody className="block divide-y divide-border lg:table-row-group">
              {page.data.map(row => <tr key={row.employee_id} className="flex flex-col items-start gap-2 py-3 wrap-anywhere transition-colors hover:bg-slate-50/60 lg:table-row">
                <td className="max-w-full lg:p-2"><strong>{row.name}</strong>
                  <span className="block text-xs text-slate-600">{row.employee_code}{!row.is_active && " · Nonaktif"}</span></td>
                <td className="max-w-full lg:p-2">{row.division_name || "Tanpa divisi"}</td>
                <td className="lg:p-2"><span className={"inline-block rounded-full px-2.5 py-1 text-xs font-medium " + labels[row.status][1]}>
                  {labels[row.status][0]}</span></td>
                <td className="lg:p-2">{row.submitted_at ? row.submitted_at.slice(11, 16) + " WIB" : "—"}</td>
                <td className="lg:p-2">{row.report_id != null &&
                  <Button variant="secondary" className="text-emerald-700 shadow-xs" aria-label={"Detail laporan " + row.name}
                    onClick={() => setDetail(row.report_id ?? undefined)}>Lihat detail</Button>}</td>
              </tr>)}
            </tbody>
          </table>
        </div>}
      <footer className="mt-3 flex border-t border-slate-100 pt-3 flex-wrap items-end justify-between gap-2 text-sm">
        <label>Baris per halaman <select className="rounded-lg border border-border p-2" value={filters.per_page}
          onChange={e => filter({ per_page: Number(e.target.value) })}>
          {[10, 20, 50].map(n => <option key={n}>{n}</option>)}
        </select></label>
        <Pagination page={page.current_page} last={page.last_page} setPage={page => filter({ page })} />
      </footer>
    </section>}
    {picker && <EmployeePicker filters={filters} close={() => setPicker(false)} choose={(name, id) => {
      setEmployee(name); filter({ employee_id: id }); setPicker(false);
    }} />}
    {detail && <ReportDetail staff id={detail} close={() => setDetail(undefined)} />}
  </div>;
}
