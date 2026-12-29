import { useId, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/types/api-error";
import EmployeePicker from "@/features/shared/presentation/EmployeePicker";
import { initialFilters } from "@/features/attendance/presentation/monitoring";
import type { AdminAttendanceRecord, AttendanceRecord } from "@/features/attendance/data/types/attendance.type";
import { full, span, wib } from "./times";
import { useSave } from "./useCorrections";

export function Origin({record:r}:{record:{manual?:boolean;corrected?:boolean}}) {
  return r.manual || r.corrected ? <small className="block font-medium text-slate-600">{[r.manual && "Dicatat oleh Admin",r.corrected && "Dikoreksi"].filter(Boolean).join(" · ")}</small> : null;
}

export function Original({record:r}:{record:AttendanceRecord}) {
  return <p className="text-xs text-muted">Rekaman asli karyawan · Masuk {r.manual ? "manual" : wib(r.captured_in_at || r.check_in_at)} · Keluar {r.manual_checkout ? "manual" : wib(r.captured_out_at || r.check_out_at) || "—"} WIB</p>;
}

type Props = {record?:AdminAttendanceRecord; employee?:{id:number;user:{name:string}}; date?:string; close:()=>void};
const field = "field mt-1 w-full min-w-0 px-3 py-2";

export default function CorrectionModal(props:Props) {
  const formId = useId();
  const [record] = useState(props.record);
  const employee = record?.employee || props.employee;
  const [person,setPerson] = useState(employee && {id:employee.id,name:employee.user.name});
  const [date,setDate] = useState(record?.attendance_date || props.date || "");
  const [picker,setPicker] = useState(false);
  const [review,setReview] = useState(false);
  const [remove,setRemove] = useState(false);
  const [start,setStart] = useState(wib(record?.check_in_at));
  const [end,setEnd] = useState(wib(record?.check_out_at));
  const [reason,setReason] = useState("");
  const save = useSave();
  const out = remove ? "" : end;
  const errors = save.error instanceof ApiError && save.error.errors;
  function submit() {
    if (!person || save.isPending) return;
    const fields = { check_in:full(start), check_out:full(out)||null, reason:reason.trim()||null };
    save.mutate(record ? { id:record.id, fields:{...fields,version:record.version,remove_checkout:remove} }
      : { fields:{...fields,employee_id:person.id,date} }, {
      onSuccess:()=>{toast.success("Absensi disimpan.");props.close();},
      onError:()=>setReview(false),
    });
  }
  return <Modal footer={<>
        <Button variant="secondary" disabled={save.isPending} onClick={()=>review ? setReview(false) : props.close()}>{review ? "Kembali" : "Batal"}</Button>
        {review ? <Button key="confirm" disabled={save.isPending} onClick={submit}>Konfirmasi simpan</Button> :
          <Button key="save" type="submit" form={formId} disabled={!person || save.isPending}>Simpan</Button>}
      </>} title={review ? "Konfirmasi absensi" : record ? "Koreksi absensi" : "Catat absensi manual"}
    description="Waktu dalam WIB. Setiap perubahan tersimpan di riwayat." close={props.close} busy={save.isPending}>
    <form id={formId} className="space-y-4 text-sm" onSubmit={e=>{e.preventDefault(); if (!review) setReview(true);}}>
      <div className="space-y-1 rounded-control bg-background p-3 wrap-anywhere">
        <strong>{person?.name || "Belum ada karyawan"} · {date}</strong>
        {record && <Original record={record}/>}
      </div>
      {!review && <>
        {!employee && <div className="space-y-3">
          <Button variant="secondary" onClick={()=>setPicker(true)}>Pilih karyawan</Button>
          <label className="block">Tanggal absensi<input required className={field} type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
        </div>}
        <div className="grid gap-3 sm:grid-cols-2">
          <label>Jam masuk<input required name="check_in" className={field} type="time" step="1" value={start} onChange={e=>setStart(e.target.value)}/></label>
          <label>Jam keluar<input name="check_out" className={field} type="time" step="1" required={!!record?.check_out_at && !remove} disabled={remove} value={out} onChange={e=>setEnd(e.target.value)}/></label>
        </div>
        {record?.check_out_at && <Button variant="secondary" onClick={()=>setRemove(!remove)}>{remove ? "Batalkan penghapusan" : "Hapus check-out"}</Button>}
        <label className="block">Alasan (opsional)<textarea className={field} value={reason} onChange={e=>setReason(e.target.value)}/></label>
      </>}
      <div className="space-y-1 rounded-control border border-border p-3 text-sm">
        <p>Sebelum · {wib(record?.check_in_at)||"—"} – {wib(record?.check_out_at)||"—"}</p>
        <p className="font-semibold text-primary-dark">Sesudah · {start} – {remove ? "Check-out dihapus" : out || "—"}</p>
        <p>Durasi · {span(start,out)}</p>
        {review && <p className="wrap-anywhere">{reason}</p>}
      </div>
      {save.error && <p role="alert" className="text-red-700">{errors && Object.values(errors).flat()[0] || save.error.message}</p>}

    </form>
    {picker && createPortal(<EmployeePicker single filters={initialFilters} close={()=>setPicker(false)}
      choose={(name,id)=>{if (id) setPerson({name,id});setPicker(false);}}/>,document.body)}
  </Modal>;
}
