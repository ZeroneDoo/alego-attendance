import { createPortal } from "react-dom";
import { useId, useState } from "react";
import { CalendarDays, Download, Paperclip, UserRound } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { Button, primary, secondary } from "@/components/ui/button";
import { Failure } from "@/components/ui/Failure";
import { LoadingRows } from "@/components/ui/Skeleton";
import { usePatterns } from "@/components/ui/motion";
import { ApiError } from "@/lib/types/api-error";
import EmployeePicker from "@/features/shared/presentation/EmployeePicker";
import { initialFilters } from "@/features/attendance/presentation/monitoring";
import { dateLabel } from "@/features/attendance/presentation/attendance";
import { categories, LeaveBadge } from "./LeaveBadge";
import type { Detail, Leave } from "../data/types/leave";
import { useDetail, usePreview, useSave, type Access } from "./useLeaves";

export type Selection = { kind: "create" } | { kind: "detail" | "edit" | "cancel"; row: Leave };
type Props = { actor: Access; selection: Selection; close: () => void };
const titles = { create: "Tambah izin & cuti", edit: "Ubah izin & cuti", cancel: "Batalkan izin & cuti", detail: "Detail izin & cuti" };
const field = "field mt-1 w-full min-w-0 px-3 py-2";
const labels = { created: "Dicatat", updated: "Diubah", cancelled: "Dibatalkan" };
const time = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });

function Summary({ data }: { data: Detail }) {
  return <div className="space-y-4 text-sm wrap-anywhere">
    <div className="flex items-center justify-between gap-3 rounded-control bg-background p-3">
      <div><strong>{data.name}</strong><p className="text-muted">{data.division}</p></div><LeaveBadge category={data.category} />
    </div>
    <p>{dateLabel(data.start_date)} – {dateLabel(data.end_date)} · {data.duration} hari kerja</p>
    <details><summary className="cursor-pointer text-primary-dark">Tanggal efektif</summary>{data.days.map(dateLabel).join(", ")}</details>
    <div><h3 className="font-semibold">Alasan</h3><p className="whitespace-pre-wrap">{data.reason}</p></div>
    {data.has_attachment && <a className={secondary} href={"/api/bff/leaves/" + data.id + "/attachment"} download><Download size={16}/>Unduh lampiran</a>}
    <h3 className="border-t border-border pt-3 font-semibold">Riwayat perubahan</h3>
    {data.history.map((event, i) => <div key={i} className="rounded-control bg-background p-3">
      <strong>{labels[event.action]} oleh {event.name}</strong>
      <p className="text-xs text-muted">{time.format(new Date(event.occurred_at.replace(" ", "T") + "Z"))} WIB</p>
      {event.reason && <p className="mt-1 whitespace-pre-wrap">{event.reason}</p>}
    </div>)}
  </div>;
}

function Fields({ actor, data }: { actor: Access; data?: Detail }) {
  const [picker, setPicker] = useState(false);
  const [person, setPerson] = useState<{ name: string; id?: number }>({ name: "" });
  const [start, setStart] = useState(data?.start_date ?? "");
  const [end, setEnd] = useState(data?.end_date ?? "");
  const preview = usePreview(actor, start, end);
  const excluded = Object.entries(preview.data?.excluded ?? {});
  return <>
    {data ? <p className="font-semibold">{data.name} · {data.division}</p> : <>
      <input type="hidden" name="employee_id" value={person.id ?? ""} />
      <Button variant="secondary" className="w-full justify-start" onClick={() => setPicker(true)}>
        <UserRound size={16}/>{person.name || "Pilih karyawan"}</Button>
      {picker && createPortal(<EmployeePicker single filters={initialFilters} close={() => setPicker(false)}
        choose={(name,id) => { setPerson({ name,id }); setPicker(false); }} />, document.body)}
    </>}
    <label>Jenis<select name="category" className={field} defaultValue={data?.category}>
      {Object.entries(categories).map(([k,v]) => <option key={k} value={k}>{v.name}</option>)}
    </select></label>
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="min-w-0">Mulai<input className={field} required type="date" name="start_date" value={start}
        onChange={e => { setStart(e.target.value); if (!end || end === start) setEnd(e.target.value); }} /></label>
      <label className="min-w-0">Selesai<input className={field} required type="date" name="end_date" min={start} value={end}
        onChange={e => setEnd(e.target.value)} /></label>
    </div>
    <input type="hidden" name="preview" value={!preview.error && preview.data?.effective.length ? "ready" : ""} />
    <div role="status" className="rounded-control bg-background p-3 text-xs">
      {preview.isFetching ? "Menghitung hari kerja…" : preview.error ? <Failure error={preview.error} retry={() => void preview.refetch()}/> :
        preview.data ? <><strong>{preview.data.effective.length} hari kerja efektif</strong>
          {!!excluded.length && <details className="mt-1"><summary className="cursor-pointer">{excluded.length} hari dikecualikan</summary>
            {excluded.map(([date,reason]) => <p key={date}>{dateLabel(date)} · {reason}</p>)}</details>}</> : "Pilih rentang tanggal yang valid."}
    </div>
    <label>Alasan<textarea name="reason" required maxLength={3000} defaultValue={data?.reason} className={field + " min-h-20"} /></label>
    <label><span className="flex items-center gap-1"><Paperclip size={14}/>{data?.has_attachment ? "Ganti lampiran" : "Lampiran"} (opsional)</span>
      <input className={field + " text-xs"} type="file" name="attachment" accept=".pdf,.jpg,.jpeg,.png" />
      <span className="text-xs text-muted">PDF, JPEG atau PNG · Maksimal 5 MiB</span>
    </label>
    {data && <label>Alasan perubahan<textarea name="change_reason" className={field} required maxLength={3000}/></label>}
  </>;
}

function Existing({ actor, row, edit }: { actor: Access; row: Leave; edit: boolean }) {
  const query = useDetail(actor, row.id);
  if (query.error) return <Failure error={query.error} retry={() => void query.refetch()} />;
  if (!query.data) return <LoadingRows label="Memuat detail…"/>;
  if (!edit) return <Summary data={query.data}/>;
  if (query.data.version !== row.version || query.data.cancelled_at) return <p role="alert">Data sudah berubah. Tutup formulir dan perbarui daftar.</p>;
  return <><input type="hidden" name="version" value={row.version}/><Fields actor={actor} data={query.data}/></>;
}

export function LeaveDialog({ actor, selection, close }: Props) {
  const formId = useId();
  const save = useSave(actor);
  const { press } = usePatterns();
  const errors = save.error instanceof ApiError ? save.error.errors : null;
  const done = () => { toast.success("Data izin dan cuti diperbarui."); close(); };
  const cancel = selection.kind === "cancel";
  return <Modal footer={selection.kind==="detail" ? <Button variant="secondary" onClick={close}>Tutup</Button> : <>
          <Button variant="secondary" disabled={save.isPending} onClick={close}>{cancel ? "Kembali" : "Batal"}</Button>
          <motion.button {...press} className={primary + (cancel ? " bg-red-700! hover:bg-red-800!" : "")} disabled={save.isPending} type="submit" form={formId}>
            {save.isPending ? "Memproses…" : cancel ? "Ya, batalkan" : "Simpan"}
          </motion.button>
        </>} title={titles[selection.kind]} busy={save.isPending} close={close}
    description={cancel ? "Riwayat tetap tersimpan setelah pembatalan." : "Tanggal mengikuti kalender kerja WIB."}>
    {selection.kind === "detail" ? <Existing actor={actor} row={selection.row} edit={false}/> :
      <form id={formId} className="space-y-4 text-sm" onSubmit={e => {
        e.preventDefault();
        if (save.isPending) return;
        const form = new FormData(e.currentTarget);
        if (selection.kind === "cancel") {
          save.mutate({ id: selection.row.id, version: selection.row.version, cancellation_reason: String(form.get("cancellation_reason")) }, { onSuccess: done });
          return;
        }
        if (!form.has("category")) return;
        if (selection.kind === "create" && !form.get("employee_id")) return toast.error("Pilih karyawan terlebih dahulu.");
        if (!form.get("preview")) return toast.error("Pastikan rentang memiliki hari kerja efektif.");
        form.delete("preview");
        const file = form.get("attachment");
        if (file instanceof File && file.size > 5 * 1024 * 1024) return toast.error("Lampiran maksimal 5 MiB.");
        if (file instanceof File && !file.name) form.delete("attachment");
        save.mutate({ id: selection.kind === "edit" ? selection.row.id : undefined, form }, { onSuccess: done });
      }}>
        <fieldset disabled={save.isPending} className="grid min-w-0 gap-3 text-label font-medium">
          {selection.kind === "cancel" ? <>
            <p className="flex gap-2"><CalendarDays size={18}/>{selection.row.name} · {dateLabel(selection.row.start_date)} – {dateLabel(selection.row.end_date)}</p>
            <label>Alasan pembatalan<textarea className={field + " min-h-24"} name="cancellation_reason" required maxLength={3000}/></label>
          </> : selection.kind === "edit" ? <Existing actor={actor} row={selection.row} edit/> : <Fields actor={actor}/>}
        </fieldset>
        {save.error && <p role="alert" className="text-red-700">{errors && Object.values(errors).flat()[0] || save.error.message}</p>}

      </form>}
  </Modal>;
}
