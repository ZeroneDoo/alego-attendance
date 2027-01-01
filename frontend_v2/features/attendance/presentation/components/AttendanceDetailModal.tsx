import CorrectionModal, { Original, Origin } from "@/features/correction/presentation/CorrectionModal";
import { Button } from "@/components/ui/button";
import { CalendarCheck, SquarePen, LogIn, LogOut, Clock, MapPin, Images } from "lucide-react";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { useContext, useState } from "react";
import { LoadingRows } from "@/components/ui/Skeleton";
import { ImagePreviewDialog } from "@/components/ui/ImagePreviewDialog";
import Image from "next/image";
import { attendanceRepository } from "../../data/repositories/attendance.repository";
import type { AttendancePhotoKind } from "../../data/types/attendance.type";
import { useAttendanceDetail, useMyAttendanceDetail } from "../hooks/useAttendances";
import { clock, dateLabel } from "../attendance";
import { AttendanceDialog, Failure } from "./AttendanceDialog";

function Photo({ id, kind }: { id: number; kind: AttendancePhotoKind }) {
  const [preview, setPreview] = useState(false);
  const [failed, setFailed] = useState(false);
  return failed ? <p role="alert">Foto tidak tersedia atau akses ditolak.</p> :
    <><button type="button" className="block w-full cursor-zoom-in" aria-label={"Perbesar foto "+kind} onClick={() => setPreview(true)}>
    <Image unoptimized width={640} height={480} src={attendanceRepository.photoUrl(id, kind)}
      alt={"Foto " + kind} loading="lazy" className="mt-2 h-auto w-full rounded-control" onError={() => setFailed(true)}/></button>
    {preview && <ImagePreviewDialog src={attendanceRepository.photoUrl(id, kind)} title={"Foto "+kind} close={() => setPreview(false)}/>}</>;
}

export default function AttendanceDetailModal({ id, close, admin = false }: {
  id: number; close: () => void; admin?: boolean;
}) {
  const [editing,setEditing] = useState(false);
  const user = useContext(CurrentUser);
  const personal = useMyAttendanceDetail(admin ? 0 : id);
  const administrative = useAttendanceDetail(admin ? id : 0);
  const detail = admin ? administrative : personal;
  const employee = administrative.data?.data.employee;
  const record = detail.data?.data;
  const profile = admin ? employee : user?.employee;
  return <AttendanceDialog wide description="Waktu, lokasi dan dokumentasi kehadiran dalam WIB." icon={CalendarCheck} title="Detail absensi" close={close}>
    {detail.isError ? <Failure error={detail.error} retry={() => void detail.refetch()}/> :
      detail.isLoading ? <LoadingRows label="Memuat detail…" count={5} /> :
      !record ? <p role="status">Data belum tersedia.</p> : <>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-border bg-background p-4 wrap-anywhere">
          <div>
            <h3 className="font-semibold">{admin ? employee?.user.name : user?.name}</h3>
            <p className="text-label text-slate-600">{profile?.employee_code || "—"} · {profile?.division?.name || "Tanpa divisi"}</p>
          </div>
          <div className="sm:text-right">
            <p className="mb-1 text-label">{dateLabel(record.attendance_date)}</p>
            {record.status === "completed" ? <span className="badge bg-blue-50 text-blue-800">Selesai</span> :
              <span className="badge bg-amber-50 text-amber-900">Belum check-out</span>}
          </div>
        </div>
        <header className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">Informasi absensi</h3>
          {admin && user?.role === "admin" && administrative.data && <Button variant="secondary" className="min-h-9! border-emerald-200! bg-pale-green! px-3! py-1.5! text-xs! text-primary-dark! hover:bg-emerald-100!"
            onClick={()=>setEditing(true)}><SquarePen size={15}/>Koreksi Absensi</Button>}
        </header>
        {record.duration_seconds != null && record.duration_seconds >= 0 && record.check_out_at && record.check_in_at &&
          <p className="flex flex-wrap items-center gap-2 text-sm tabular-nums"><Clock size={16} className="text-primary-dark"/>Durasi absensi {Math.floor(record.duration_seconds / 3600)} jam {Math.floor(record.duration_seconds / 60) % 60} menit {record.duration_seconds % 60} detik</p>}

        <div className="grid gap-3 text-sm sm:grid-cols-2">
          {(["check_in", "check_out"] as const).map(key => {
            const incoming = key === "check_in";
            const lat = incoming ? record.check_in_latitude : record.check_out_latitude;
            const lng = incoming ? record.check_in_longitude : record.check_out_longitude;
            const address = (incoming ? record.check_in_address : record.check_out_address)?.trim();
            return <section className="min-w-0 rounded-control border border-border p-3" key={key}>
              <h3 className="flex flex-wrap items-center gap-2 font-semibold">{incoming ? <LogIn size={18} className="text-emerald-600"/> : <LogOut size={18} className="text-blue-600"/>}{incoming ? "Check-in" : "Check-out"}</h3>
              <p className="mt-2 flex items-center gap-2 font-medium tabular-nums"><Clock size={15} />{clock(incoming ? record.check_in_at : record.check_out_at)}</p>
              <p className="mt-3 flex gap-2 border-t border-border pt-3 text-label wrap-anywhere text-slate-600"><MapPin className="shrink-0" size={15} />{address ||
                (lat != null && lng != null ? lat + ", " + lng : "Lokasi tidak tersedia")}</p>
              {address && <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer"
                className="text-xs text-slate-600 underline">© OpenStreetMap contributors</a>}
            </section>;
          })}
        </div>
        {(record.manual || record.corrected) && <div className="space-y-1 rounded-control bg-background p-3">
          <Origin record={record}/>
          <Original record={record}/>
        </div>}
        {editing && user?.role === "admin" && administrative.data && <CorrectionModal record={administrative.data.data} close={()=>setEditing(false)}/>}
        <section className="border-t border-border pt-4">
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-primary-dark"><Images size={17} />Dokumentasi</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {(["check-in", "check-out"] as const).map(kind => <figure key={kind} className="min-w-0 rounded-control border border-border bg-background p-3 text-label">
              <figcaption className="font-medium">Foto {kind}</figcaption>
              {(kind === "check-in" ? record.has_check_in_photo : record.has_check_out_photo)
                ? <Photo id={id} kind={kind} /> : <p className="mt-2 text-muted">Belum ada foto</p>}
            </figure>)}
          </div>
        </section>
      </>}
  </AttendanceDialog>;
}
