import Obligation from "./Obligation";
import { FileText, Clock, CalendarDays, History } from "lucide-react";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { useContext } from "react";
import Notes from "./ReportNotes";
import { DetailDialog as Modal } from "@/components/ui/Modal";
import { Failure } from "@/components/ui/Failure";
import { LoadingRows } from "@/components/ui/Skeleton";
import { dateLabel } from "@/features/attendance/presentation/attendance";
import { useReportDetail } from "../hooks/useReports";
import { timestamp } from "../monitoring";

export default function ReportDetail({ id, close, staff = false }: { id: number; close: () => void; staff?: boolean }) {
  const user = useContext(CurrentUser);
  const query = useReportDetail(id, staff);
  const report = query.data;
  const employee = report && "employee" in report ? report.employee : null;
  return <Modal wide description="Isi laporan, waktu pengiriman dan catatan admin." icon={FileText} title="Detail laporan" close={close}>
    {query.isError && <Failure error={query.error} retry={() => void query.refetch()} />}
    {report ? <>
      <article className="space-y-2 text-sm wrap-anywhere">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-primary-dark">Informasi laporan</h3>
        {!staff && <p className="font-medium">{[user?.name, user?.employee?.employee_code, user?.employee?.division?.name || "Tanpa divisi"].filter(Boolean).join(" · ")}</p>}
        {employee && <p className="font-medium">{employee.user.name} · {employee.employee_code} · {employee.division?.name || "Tanpa divisi"}</p>}
        <p className="text-slate-600">{dateLabel(report.report_date)}</p>
        {report.obligation && <Obligation value={report.obligation}/>}
        <div className="space-y-2 rounded-control border border-border bg-background p-4">
        <h3 className="text-base font-semibold">{report.title}</h3>
        <p className="whitespace-pre-wrap leading-6">{report.description}</p></div>
        <dl className="grid gap-3 py-2 text-label tabular-nums sm:grid-cols-3">
          <div><dt className="flex items-center gap-2 text-muted"><Clock size={15} />Dikirim</dt>
            <dd>{timestamp(report.submitted_at)}</dd></div>
          <div><dt className="flex items-center gap-2 text-muted"><History size={15} />Diperbarui</dt>
            <dd>{timestamp(report.updated_at)}</dd></div>
          <div><dt className="flex items-center gap-2 text-muted"><CalendarDays size={15} />Batas saat dikirim</dt>
            <dd>{timestamp(report.deadline_at_submission)}</dd></div>
        </dl>
      </article>
      <Notes id={id} staff={staff} />
    </> : query.isLoading ? <LoadingRows label="Memuat detail laporan" count={5} /> :
      query.isPaused && <p role="status">Periksa koneksi Anda.</p>}
  </Modal>;
}
