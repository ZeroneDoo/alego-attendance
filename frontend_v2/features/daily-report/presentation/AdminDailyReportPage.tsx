"use client";

import { useState } from "react";
import { Eye, RefreshCw } from "lucide-react";
import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import { secondary } from "@/components/ui/Button";
import { Heading } from "@/features/dashboard/presentation/components/Dashboard";
import { Failure } from "@/components/ui/Failure";
import { TableSkeleton } from "@/components/ui/Skeleton";
import MonitoringFilters, { field } from "@/features/shared/presentation/MonitoringFilters";
import { initialFilters, updateFilters, type Filters } from "@/features/attendance/presentation/monitoring";
import type { MonitoringParams } from "../data/types/daily-report.type";
import { useReportMonitoring } from "./hooks/useReports";
import { Origin } from "@/features/correction/presentation/CorrectionModal";
import Obligation from "./components/Obligation";
import { labels, statuses } from "./monitoring";
import ReportDetail from "./components/ReportDetail";
import ReportSummary from "./components/ReportSummary";
import { Pagination } from "./components/ReportHistory";

const filtersByStatus = [...statuses, "optional" as const, "exempt" as const];

type Selection = Filters & Pick<MonitoringParams, "date" | "status">;

export default function AdminDailyReportPage() {
  const { press } = usePatterns();
  const [filters, setFilters] = useState<Selection>(initialFilters);
  const [detail, setDetail] = useState<number>();
  const query = useReportMonitoring(filters);
  const data = query.data;
  const today = data?.server_now.slice(0, 10);
  const page = data?.employees;
  function filter(change: Partial<Selection>) {
    setFilters(prev => updateFilters(prev, change));
  }

  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Heading title="Laporan Harian" detail="Pantau pengiriman laporan dan berikan catatan kepada karyawan." />
      <motion.button {...press} className={secondary} disabled={query.isFetching} onClick={() => void query.refetch()}>
        <RefreshCw size={16} />Perbarui
      </motion.button>
    </div>
    {(data || query.isLoading) && <ReportSummary data={data} />}
    <section aria-label="Monitoring laporan" className="panel relative min-w-0 overflow-hidden">
      <MonitoringFilters filters={filters} filter={filter} reset={() => setFilters(initialFilters)} statusActive={!!filters.status}
        date={<label className="min-w-0 max-sm:w-full">
          <span className="sr-only">Tanggal WIB</span>
          <input type="date" className={field + " max-sm:w-full"} max={today} value={filters.date ?? today ?? ""}
            onChange={e => filter({ date: e.target.value || undefined })} />
        </label>}>
        <label>Status laporan
          <select className={field} value={filters.status ?? ""}
            onChange={e => filter({ status: filtersByStatus.find(s => s === e.target.value) })}>
            <option value="">Semua status</option>
            {filtersByStatus.map(s => <option value={s} key={s}>{labels[s][0]}</option>)}
          </select>
        </label>
      </MonitoringFilters>
      {query.isError && <Failure error={query.error} retry={() => void query.refetch()} />}
      {query.isPaused && <p role="status">Periksa koneksi Anda.</p>}
      {query.isLoading && <TableSkeleton label="Memuat laporan karyawan" columns={5} />}
      {page && <section aria-label="Daftar karyawan" className="min-w-0">
        {!page.data.length ? <p role="status" className="p-5 text-sm">Tidak ada karyawan sesuai filter.</p> :
          <div className="overflow-x-auto">
            <table className="block w-full text-left text-label lg:table lg:table-fixed">
              <thead className="hidden border-b border-border bg-background text-xs font-medium uppercase tracking-wide text-slate-600 lg:table-header-group">
                <tr>{["Karyawan", "Divisi", "Status", "Dikirim (WIB)", "Laporan", "Aksi"].map(h =>
                  <th scope="col" key={h} className={h === "Aksi" ? "w-16 px-2" : "px-3 py-3"}>{h}</th>)}</tr>
              </thead>
              <tbody className="block divide-y divide-border lg:table-row-group">
                {page.data.map(row => <tr key={row.employee_id} className="relative flex flex-col items-start gap-1 p-4 pr-16 wrap-anywhere transition-colors hover:bg-slate-50/60 lg:table-row">
                  <td className="max-w-full lg:px-3 lg:py-2"><strong>{row.name}</strong>
                    <span className="block text-xs text-slate-600">{row.employee_code}{!row.is_active && " · Nonaktif"}</span></td>
                  <td className="max-w-full lg:px-3 lg:py-2">{row.division_name || "Tanpa divisi"}</td>
                  <td className="lg:px-3 lg:py-2"><span className={"badge " + labels[row.status][1]}>
                    {row.status === "exempt" || row.status === "optional" ? "Belum dikirim" : labels[row.status][0]}</span>
                    <Obligation value={row.obligation}/><Origin record={row}/></td>
                  <td className="lg:px-3 lg:py-2">{row.submitted_at ? row.submitted_at.slice(11, 16) + " WIB" : "—"}</td>
                  <td className="lg:px-3 lg:py-2">{row.title || "—"}</td>
                  <td className="max-lg:absolute max-lg:top-3 max-lg:right-3 lg:p-2">{row.report_id != null &&
                    <motion.button {...press} className="icon-control text-primary-dark" aria-label={"Detail laporan " + row.name}
                      onClick={() => setDetail(row.report_id ?? undefined)}><Eye size={17} /></motion.button>}</td>
                </tr>)}
              </tbody>
            </table>
          </div>}
        <footer className="flex border-t border-border bg-background p-4 flex-wrap items-center justify-between gap-2 text-sm">
          <label>Baris per halaman <select className="field p-2" value={filters.per_page}
            onChange={e => filter({ per_page: Number(e.target.value) })}>
            {[10, 20, 50].map(n => <option key={n}>{n}</option>)}
          </select></label>
          <Pagination page={page.current_page} last={page.last_page} setPage={page => filter({ page })} />
        </footer>
      </section>}
    </section>
    {detail && <ReportDetail staff id={detail} close={() => setDetail(undefined)} />}
  </div>;
}
