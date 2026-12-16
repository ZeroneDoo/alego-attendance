import { CalendarCheck, LogIn, LogOut } from "lucide-react";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { useContext } from "react";
import { LoadingRows } from "@/components/ui/Skeleton";
import { useState } from "react";
import Image from "next/image";
import { attendanceRepository } from "../../data/repositories/attendance.repository";
import type { AttendancePhotoKind } from "../../data/types/attendance.type";
import { useAttendanceDetail, useMyAttendanceDetail } from "../hooks/useAttendances";
import { clock, dateLabel } from "../attendance";
import { AttendanceDialog, Failure } from "./AttendanceDialog";

function Photo({ id, kind }: { id: number; kind: AttendancePhotoKind }) {
  const [failed, setFailed] = useState(false);
  return failed ? <p role="alert">Foto tidak tersedia atau akses ditolak.</p> :
    <Image unoptimized width={640} height={480} src={attendanceRepository.photoUrl(id, kind)}
      alt={"Foto " + kind} className="mt-2 h-auto w-full rounded-xl" onError={() => setFailed(true)}/>;
}

export default function AttendanceDetailModal({ id, close, admin = false }: {
  id: number; close: () => void; admin?: boolean;
}) {
  const user = useContext(CurrentUser);
  const personal = useMyAttendanceDetail(admin ? 0 : id);
  const administrative = useAttendanceDetail(admin ? id : 0);
  const detail = admin ? administrative : personal;
  const employee = administrative.data?.data.employee;
  const record = detail.data?.data;
  return <AttendanceDialog icon={CalendarCheck} title="Detail absensi" close={close}>
    {detail.isError ? <Failure error={detail.error} retry={() => void detail.refetch()}/> :
      detail.isLoading ? <LoadingRows label="Memuat detail…" count={5} /> :
      !record ? <p role="status">Data belum tersedia.</p> : <>
        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600">Informasi karyawan</h3>
        {!admin && <p className="font-semibold">{user?.name}</p>}
        {admin && employee && <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
          <h3 className="font-semibold">{employee.user.name}</h3>
          <p className="text-sm text-slate-500">{employee.employee_code || "—"} · {employee.division?.name || "Tanpa divisi"}</p>
        </div>}
        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600">Absensi</h3>
        {record.duration_seconds != null && record.duration_seconds >= 0 && record.check_out_at && record.check_in_at &&
          <p className="text-sm">Durasi absensi: {Math.floor(record.duration_seconds / 3600)} jam {Math.floor(record.duration_seconds / 60) % 60} menit {record.duration_seconds % 60} detik</p>}
        <p className="text-sm">{dateLabel(record.attendance_date)} · {record.status === "completed" ? "Selesai" : "Belum check-out"}</p>
        <div className="grid gap-4 text-sm sm:grid-cols-2">
          {(["check_in", "check_out"] as const).map(key => {
            const incoming = key === "check_in";
            const lat = incoming ? record.check_in_latitude : record.check_out_latitude;
            const lng = incoming ? record.check_in_longitude : record.check_out_longitude;
            const address = (incoming ? record.check_in_address : record.check_out_address)?.trim();
            const hasPhoto = incoming ? record.has_check_in_photo : record.has_check_out_photo;
            return <section className="min-w-0 rounded-xl border border-slate-100 bg-slate-50 p-3" key={key}>
              <h3 className="flex flex-wrap items-center gap-2 font-semibold">{incoming ? <LogIn size={18} className="text-emerald-600"/> : <LogOut size={18} className="text-blue-600"/>}{incoming ? "Check-in" : "Check-out"} · {clock(incoming ? record.check_in_at : record.check_out_at)}</h3>
              <p className="mt-1 break-words text-xs text-slate-500">{address ||
                (lat != null && lng != null ? lat + ", " + lng : "Lokasi tidak tersedia")}</p>
              {address && <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer"
                className="text-xs text-slate-600 underline">© OpenStreetMap contributors</a>}
              {hasPhoto ? <Photo id={id} kind={incoming ? "check-in" : "check-out"}/> :
                <p className="mt-2 text-slate-500">Belum ada foto</p>}
            </section>;
          })}
        </div>
      </>}
  </AttendanceDialog>;
}
