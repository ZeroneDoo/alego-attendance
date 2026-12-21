"use client";

import { useState } from "react";
import { RefreshCw, LogIn, Clock } from "lucide-react";
import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import { Heading } from "@/features/dashboard/presentation/components/Dashboard";
import { secondary } from "@/components/ui/Button";
import { Failure } from "@/components/ui/Failure";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { ApiError } from "@/lib/types/api-error";
import { Origin } from "@/features/correction/presentation/CorrectionModal";
import Obligation from "./components/Obligation";
import { clock, dateLabel } from "@/features/attendance/presentation/attendance";
import type { ReportStatus } from "../data/types/daily-report.type";
import { useTodayReport } from "./hooks/useReports";
import ReportForm from "./components/ReportForm";
import ReportHistory from "./components/ReportHistory";
import ReportDetail from "./components/ReportDetail";

const labels: Record<ReportStatus, [string, string]> = {
  not_checked_in: ["Belum check-in", "bg-slate-100 text-slate-700"],
  exempt: ["Dibebaskan", "bg-violet-50 text-violet-800"],
  optional: ["Opsional", "bg-blue-50 text-blue-800"],
  pending: ["Belum dikirim", "bg-amber-50 text-amber-800"],
  submitted: ["Sudah dikirim", "bg-emerald-50 text-emerald-800"],
  missed: ["Batas waktu terlewat", "bg-rose-50 text-rose-800"],
  unknown: ["Status belum tersedia", "bg-slate-100 text-slate-700"],
};

export default function DailyReportPage() {
  const { press } = usePatterns();
  const query = useTodayReport();
  const today = query.data;
  const [detail, open] = useState<number>();
  const [status, tone] = labels[today?.status ?? "unknown"] ?? labels.unknown;
  if (query.error instanceof ApiError && [401, 403].includes(query.error.status)) {
    return <Failure error={query.error} />;
  }
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Heading title="Laporan Harian" detail="Catat pekerjaan hari ini dan lihat masukan dari admin." />
      <motion.button {...press} className={secondary} disabled={query.isFetching} onClick={() => void query.refetch()}>
        <RefreshCw size={16} aria-hidden /> Perbarui status
      </motion.button>
    </div>
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <section aria-label="Laporan hari ini" className="panel min-w-0 space-y-4 p-4 sm:p-panel">
        {query.isError && <Failure error={query.error} retry={() => void query.refetch()} />}
        {today ? <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-section font-semibold">{dateLabel(today.date)}</h2>
            <span role="status" className={"badge " + tone}>{today.status === "optional" || today.status === "exempt" ? "Belum dikirim" : status}</span>
            <Obligation value={today.obligation}/><Origin record={today}/>
          </div>
          <dl className="flex flex-wrap justify-between gap-3 rounded-control border border-border bg-background p-3 text-label">
            <div><dt className="flex items-center gap-2 text-slate-600"><LogIn size={15} className="text-primary-dark" />Check-in</dt>
              <dd className="mt-1 text-base font-semibold tabular-nums">{today.check_in_at ? clock(today.check_in_at) + " WIB" : "Belum check-in"}</dd></div>
            <div><dt className="flex items-center gap-2 text-slate-600"><Clock size={15} className="text-amber-700" />Batas pengiriman</dt>
              <dd className="mt-1 text-base font-semibold tabular-nums">{today.deadline_at ? clock(today.deadline_at) + " WIB" : "Belum tersedia"}</dd></div>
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
    </div>
    {detail && <ReportDetail id={detail} close={() => open(undefined)} />}
  </div>;
}
