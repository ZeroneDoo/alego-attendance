import { useState } from "react";
import { ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Failure } from "@/components/ui/Failure";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { reportClock } from "../monitoring";
import { dateLabel } from "@/features/attendance/presentation/attendance";
import { useHistory } from "../hooks/useReports";

export function Pagination({ page, last, setPage }: { page: number; last: number; setPage: (n: number) => void }) {
  if (last <= 1 && page === 1) return null;
  return <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4 text-sm">
    <Button variant="secondary" aria-label="Halaman sebelumnya" disabled={page <= 1}
      onClick={() => setPage(page - 1)}><ChevronLeft size={16} /></Button>
    {page} / {last}
    <Button variant="secondary" aria-label="Halaman berikutnya" disabled={page >= last}
      onClick={() => setPage(page + 1)}><ChevronRight size={16} /></Button>
  </div>;
}

export default function ReportHistory({ open }: { open: (id: number) => void }) {
  const [page, setPage] = useState(1);
  const [date, setDate] = useState("");
  const query = useHistory({ page, per_page: 10, date: date || undefined });
  const history = query.data;
  return <section className="panel min-w-0 p-4 sm:p-panel">
    <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-section font-semibold">Riwayat laporan</h2>
      <label className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
        Tanggal
        <input type="date" className="field min-w-0 max-w-full px-3 py-2"
          value={date} onChange={event => { setDate(event.target.value); setPage(1); }} />
      </label>
    </header>
    {query.isError && <Failure error={query.error} retry={() => void query.refetch()} />}
    {history ? <>
      {!history.data.length && <p role="status" className="text-sm text-slate-600">
        {date ? "Tidak ada laporan pada tanggal ini." : "Belum ada laporan yang dikirim."}
      </p>}
      <ul className="divide-y divide-slate-100 border-t border-slate-100">
        {history.data.map(report => <li key={report.id}>
          <button className="relative flex w-full cursor-pointer flex-col gap-1 rounded-control py-3 pr-10 pl-2 text-left text-sm hover:bg-background"
            onClick={() => open(report.id)}>
            <span className="text-xs text-muted">{dateLabel(report.report_date)} · {reportClock(report.submitted_at)}</span>
            <span className="min-w-0 flex-1 font-medium wrap-anywhere">{report.title}</span>
            <span className="absolute top-1/2 right-2 -translate-y-1/2 text-primary-dark"><Eye size={17} /><span className="sr-only">Lihat detail</span></span>
          </button>
        </li>)}
      </ul>
      <Pagination page={history.current_page} last={history.last_page} setPage={setPage} />
    </> : query.isLoading ? <TableSkeleton label="Memuat riwayat laporan" columns={3} /> :
      query.isPaused && <p role="status">Periksa koneksi Anda.</p>}
  </section>;
}
