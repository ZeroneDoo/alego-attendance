"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Failure } from "@/components/ui/Failure";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { ApiError } from "@/lib/types/api-error";
import { clock, dateLabel } from "@/features/attendance/presentation/attendance";
import type { ReportStatus } from "../data/types/daily-report.type";
import { useTodayReport } from "./hooks/useReports";
import ReportForm from "./components/ReportForm";
import ReportHistory from "./components/ReportHistory";
import ReportDetail from "./components/ReportDetail";

const labels: Record<ReportStatus, [string, string]> = {
  not_checked_in: ["Belum check-in", "bg-slate-100 text-slate-700"],
  pending: ["Belum dikirim", "bg-amber-50 text-amber-800"],
  submitted: ["Sudah dikirim", "bg-emerald-50 text-emerald-800"],
  missed: ["Batas waktu terlewat", "bg-rose-50 text-rose-800"],
  unknown: ["Status belum tersedia", "bg-slate-100 text-slate-700"],
};

export default function DailyReportPage() {
  const query = useTodayReport();
  const today = query.data;
  const [detail, open] = useState<number>();
  const [status, tone] = labels[today?.status ?? "unknown"] ?? labels.unknown;
  if (query.error instanceof ApiError && [401, 403].includes(query.error.status)) {
    return <Failure error={query.error} />;
  }
  return <div className="mx-auto max-w-5xl space-y-5 text-slate-900">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-lg md:text-2xl font-bold text-slate-900 tracking-tight">Laporan Harian</h1>
        <p className="mt-1 text-sm text-slate-600">Catat pekerjaan hari ini dan lihat masukan dari admin.</p>
      </div>
      <Button variant="secondary" disabled={query.isFetching} onClick={() => void query.refetch()}>
        <RefreshCw size={16} aria-hidden /> Perbarui status
      </Button>
    </header>
    <section aria-label="Laporan hari ini" className="space-y-5 rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-6">
      {query.isError && <Failure error={query.error} retry={() => void query.refetch()} />}
      {today ? <>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">{dateLabel(today.date)}</h2>
          <span role="status" className={"rounded-full px-2.5 py-1 text-xs font-semibold " + tone}>{status}</span>
        </div>
        <dl className="flex flex-wrap gap-x-10 gap-y-2 rounded-xl bg-slate-50 p-4 text-sm">
          <div><dt className="text-slate-600">Check-in</dt>
            <dd className="font-semibold">{today.check_in_at ? clock(today.check_in_at) + " WIB" : "Belum check-in"}</dd></div>
          <div><dt className="text-slate-600">Batas pengiriman</dt>
            <dd className="font-semibold">{today.deadline_at ? clock(today.deadline_at) + " WIB" : "Belum tersedia"}</dd></div>
        </dl>
        <ReportForm key={today.date} today={today} blocked={query.isError || query.expired || query.isPaused ||
          (!query.isFetchedAfterMount && query.isFetching)} />
      </> : query.isLoading ? <LoadingRegion label="Memuat laporan hari ini" className="space-y-5">
        <div className="flex justify-between"><Skeleton className="h-6 w-2/5" /><Skeleton className="h-6 w-1/3" /></div>
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-4 w-24" /><Skeleton className="h-11" />
        <Skeleton className="h-4 w-32" /><Skeleton className="h-36" />
        <Skeleton className="ml-auto h-10 w-36" />
      </LoadingRegion> : !query.isError && <p role="status">Status belum tersedia. Periksa koneksi Anda.</p>}
    </section>
    <ReportHistory open={open} />
    {detail && <ReportDetail id={detail} close={() => open(undefined)} />}
  </div>;
}
