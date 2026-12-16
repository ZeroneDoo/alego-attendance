import { FileText } from "lucide-react";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { useContext } from "react";
import Notes from "./ReportNotes";
import { Modal } from "@/components/ui/Modal";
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
  return <Modal icon={FileText} title="Detail laporan" close={close}>
    {query.isError && <Failure error={query.error} retry={() => void query.refetch()} />}
    {report ? <>
      <article className="space-y-2 text-sm wrap-anywhere">
        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600">Informasi laporan</h3>
        {!staff && <p className="font-medium">{user?.name}</p>}
        {employee && <p className="font-medium">{employee.user.name} · {employee.employee_code} · {employee.division?.name || "Tanpa divisi"}</p>}
        <p className="text-slate-600">{dateLabel(report.report_date)}</p>
        <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-3">
        <h3 className="text-base font-semibold">{report.title}</h3>
        <p className="whitespace-pre-wrap leading-6">{report.description}</p></div>
        <div className="space-y-1 pt-2 tabular-nums text-xs text-slate-600">
          <p>Dikirim · {timestamp(report.submitted_at)}</p>
          {report.updated_at && <p>Diperbarui · {timestamp(report.updated_at)}</p>}
          <p>Batas saat dikirim · {timestamp(report.deadline_at_submission)}</p>
        </div>
      </article>
      <Notes id={id} staff={staff} />
    </> : query.isLoading ? <LoadingRows label="Memuat detail laporan" count={5} /> :
      query.isPaused && <p role="status">Periksa koneksi Anda.</p>}
  </Modal>;
}
