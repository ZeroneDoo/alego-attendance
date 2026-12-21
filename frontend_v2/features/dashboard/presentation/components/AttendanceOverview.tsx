import { Origin } from "@/features/correction/presentation/CorrectionModal";
import { LeaveBadge } from "@/features/leave/presentation/LeaveBadge";
import type { AttendanceCell, AttendanceMonitoring } from "@/features/attendance/data/types/attendance.type";
import { clock } from "@/features/attendance/presentation/attendance";
import { personalLabel } from "../attendanceDashboard";
import { Preview } from "./Dashboard";

export function attendanceCells(record?: AttendanceCell, leave?: Parameters<typeof LeaveBadge>[0]['category'], voluntary=false) {
  const tone = !record ? "bg-slate-100 text-slate-700" : record.status === "completed"
    ? "bg-blue-50 text-blue-700" : "bg-emerald-50 text-emerald-800";
  return [clock(record?.check_in_at), clock(record?.check_out_at),
    <div key="status">{leave ? <LeaveBadge category={leave}/> :
      <span className={"badge " + tone}>{!record && voluntary ? "Tidak wajib" : personalLabel(record ?? null)}</span>}
      {record && <Origin record={record}/>}</div>];
}

export default function AttendanceOverview({ data }: { data: AttendanceMonitoring }) {
  return <Preview columns={["Karyawan", "Masuk", "Keluar", "Status"]} empty="Belum ada karyawan aktif."
    rows={data.employees.data.map(person => ({
      id: person.id,
      cells: [<div key="profile" className="font-medium">{person.user.name}
        <p className="text-xs font-normal text-muted">{person.division?.name ?? "Tanpa divisi"}</p></div>,
        ...attendanceCells(person.attendances.find(a => a.attendance_date === data.today),person.leaves?.[data.today],data.summary.find(day=>day.date===data.today)?.effective_working_day === false)],
    }))} />;
}
