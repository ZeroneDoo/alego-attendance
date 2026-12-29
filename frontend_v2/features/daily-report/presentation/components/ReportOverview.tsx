import Link from "next/link";
import { Failure } from "@/components/ui/Failure";
import { LoadingRows, TableSkeleton } from "@/components/ui/Skeleton";
import { primary } from "@/components/ui/button";
import { reportClock } from "../monitoring";
import { dateLabel } from "@/features/attendance/presentation/attendance";
import { useReportList, useReportMonitoring, useTodayReport } from "../hooks/useReports";
import { labels, reportLink } from "../monitoring";
import ReportSummary from "./ReportSummary";

export function ManagementReportOverview() {
  const recent = useReportList({ per_page: 5 });
  const query = useReportMonitoring({ per_page: 1 });
  return <section className="space-y-3">
    <h2 className="font-semibold">Laporan harian</h2>
    {query.isError && <Failure error={query.error} retry={() => void query.refetch()} />}
    {(query.isLoading || query.data) && <ReportSummary data={query.data} />}
    {query.isPaused && <p role="status">Periksa koneksi Anda.</p>}
    {recent.isError && <Failure error={recent.error} retry={() => void recent.refetch()} />}
    {recent.isLoading && <TableSkeleton label="Memuat laporan terbaru" columns={3}/>}
    {recent.data && <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-3 font-semibold">Laporan terbaru</h3>
      {!recent.data.total ? <p className="text-sm">Belum ada laporan.</p> :
        <table className="w-full table-fixed text-left text-sm wrap-anywhere">
          <thead className="bg-slate-50/70 text-xs text-slate-500"><tr>
            <th className="p-2">Karyawan</th><th>Judul</th><th>Dikirim (WIB)</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">{recent.data.data.map(report =>
            <tr key={report.id}>
              <td className="p-2">{report.employee.user.name}</td>
              <td><span className="line-clamp-2">{report.title}</span></td>
              <td>{dateLabel(report.report_date)} · {reportClock(report.submitted_at)}</td>
            </tr>)}</tbody>
        </table>}
    </section>}
  </section>;
}

export function EmployeeReportOverview() {
  const query = useTodayReport();
  const today = query.data;
  const link = today && reportLink(today, query.expired || query.isError);
  return <section className="space-y-3 rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5">
    <h2 className="font-semibold text-emerald-700">Laporan harian</h2>
    {query.isError && <Failure error={query.error} retry={() => void query.refetch()} />}
    {today && link ? <>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className={"rounded-lg px-2 py-1 font-medium " + labels[today.status][1]}>{labels[today.status][0]}</span>
        <span>{today.deadline_at ? "Batas pengiriman " + reportClock(today.deadline_at) : "Batas waktu belum diketahui"}</span>
      </div>
      <p className="text-sm text-slate-600">{link.description}</p>
      <Link className={primary} href="/daily-reports">{link.label}</Link>
    </> : query.isLoading ? <LoadingRows label="Memuat laporan hari ini" /> :
      query.isPaused && <p role="status">Periksa koneksi Anda.</p>}
  </section>;
}
