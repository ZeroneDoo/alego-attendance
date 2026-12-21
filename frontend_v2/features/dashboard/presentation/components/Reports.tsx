import { percent } from "../attendanceDashboard";
import type { AdminReport, DailyReport, ReportMonitoring } from "@/features/daily-report/data/types/daily-report.type";
import { labels, summaryStatuses, timestamp } from "@/features/daily-report/presentation/monitoring";
import { Preview } from "./Dashboard";

export function Reports({ reports, personal = false }: { reports: (AdminReport | DailyReport)[]; personal?: boolean }) {
  return <Preview columns={personal ? ["Judul", "Dikirim", "Status"] : ["Karyawan", "Judul", "Dikirim"]}
    empty="Belum ada laporan harian." rows={reports.map(report => {
      const title = <span key="title" className="line-clamp-2" title={report.title}>{report.title}</span>;
      const sent = <span key="time" className="text-xs text-slate-600">{timestamp(report.submitted_at)}</span>;
      return { id: report.id, cells: "employee" in report ? [report.employee.user.name, title, sent] :
        [title, sent, <span key="status" className={"badge " + labels.submitted[1]}>Dikirim</span>] };
    })} />;
}

export function Gauge({ data }: { data: ReportMonitoring }) {
  const { required, percentage, optional, exempt } = data.metrics;
  const colors = ["bg-primary", "bg-amber-400", "bg-rose-500", "bg-slate-300", "bg-indigo-500", "bg-violet-500"];
  return <>
    <div className="relative mx-auto mb-4 max-w-48 text-center">
      <svg viewBox="0 0 200 102" aria-hidden>
        {Array.from({ length: 32 }, (_, i) =>
          <rect key={i} x="96.5" y="3" width="7" height="26" rx="3.5"
            transform={"rotate(" + (-87 + i * 174 / 31) + " 100 100)"}
            className={i < Math.round((percentage ?? 0) * 0.32) ? "fill-primary" : "fill-gray-200"} />)}
      </svg>
      <div className="absolute inset-x-0 bottom-0">
        <p className="text-2xl font-semibold tracking-tight">{percent(percentage)}</p>
        <p className="text-xs text-muted">dari {required} wajib</p>
      </div>
    </div>
    <p className="mb-2 text-center text-xs text-muted">{optional} opsional · {exempt} dibebaskan</p>
    <dl className="space-y-1.5 text-label">{summaryStatuses(data).map((status, i) =>
      <div key={status} className="flex justify-between gap-2">
        <dt className="flex items-center gap-2 text-slate-600"><span className={"size-2 rounded-full " + colors[i]} />{labels[status][0]}</dt>
        <dd className="font-semibold tabular-nums">{data.summary[status]}</dd>
      </div>)}</dl>
  </>;
}
