import { MessageSquareText, MessageSquarePlus, Pencil, Send, Trash2 } from "lucide-react";
import { useContext, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Failure } from "@/components/ui/Failure";
import { LoadingRows } from "@/components/ui/Skeleton";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { ApiError } from "@/lib/types/api-error";
import { ownsNote, timestamp, uncertainNote, validNote } from "../monitoring";
import { useChangeNote, useNotes, type NoteChange } from "../hooks/useReports";
import { Pagination } from "./ReportHistory";

export default function Notes({ id, staff }: { id: number; staff: boolean }) {
  const user = useContext(CurrentUser);
  const [page, setPage] = useState(1);
  const query = useNotes(id, { page, per_page: 5 }, staff);
  const notes = query.data;
  const change = useChangeNote(id);
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<number>();
  const [deleting, setDeleting] = useState<number>();
  const input = useRef<HTMLTextAreaElement>(null);
  const sending = useRef(false);
  const original = notes?.data.find(item => item.id === editing);
  const allowed = staff && !!user?.is_active && ["admin", "super_admin"].includes(user.role);
  const uncertain = change.isError && uncertainNote(change.error instanceof ApiError ? change.error.status : undefined);
  const blocked = change.isPending || !notes || query.isError || query.isPaused || uncertain;
  const editable = !editing || (original && ownsNote(user, original));
  const ready = !blocked && editable && validNote(draft, original?.note);

  function cancel() {
    setEditing(undefined);
    setDraft("");
    change.reset();
  }

  function save(operation: NoteChange) {
    if (!allowed || blocked || sending.current) return;
    if (operation.action !== "create" && !notes?.data.some(n => n.id === operation.noteId && ownsNote(user, n))) return;
    sending.current = true;
    change.mutate(operation, {
      onSuccess: () => {
        if (operation.action === "delete") {
          if (page > 1 && notes?.data.length === 1) setPage(page - 1);
        } else {
          setDraft("");
          setEditing(undefined);
          if (operation.action === "create" && notes) setPage(Math.floor(notes.total / 5) + 1);
        }
        toast.success(operation.action === "delete" ? "Catatan dihapus." : "Catatan disimpan.");
      },
      onSettled: () => { sending.current = false; setDeleting(undefined); },
    });
  }

  return <section className="space-y-3 border-t border-border pt-4 text-sm">
    <h3 className="flex items-center gap-2 font-semibold text-primary-dark">
      <MessageSquareText size={17} aria-hidden />Catatan admin
    </h3>
    {query.isError && <Failure error={query.error} retry={() => void query.refetch()} />}
    {notes ? <>
      {!notes.total && <p className="flex items-center gap-2 py-1 text-sm text-muted"><MessageSquareText size={16} aria-hidden />Belum ada catatan.</p>}
      {notes.data.map(item => <article key={item.id} className="group relative space-y-1 wrap-anywhere rounded-control border border-border bg-background p-3">
        <h4 className="font-semibold group-has-[button]:pr-20">{item.author?.name || "Penulis tidak tersedia"}
          {item.author && " · " + (item.author.role === "super_admin" ? "Super Admin" :
            item.author.role === "admin" ? "Admin" : item.author.role)}</h4>
        <p className="text-xs text-muted group-has-[button]:pr-20">{timestamp(item.created_at)}
          {item.updated_at && item.updated_at !== item.created_at && " · Diedit " + timestamp(item.updated_at)}</p>
        <p className="whitespace-pre-wrap leading-6">{item.note}</p>
        {allowed && ownsNote(user, item) && <div className="absolute top-2 right-2 flex gap-1">
          <button aria-label="Edit catatan" className="icon-control size-8 text-primary-dark disabled:opacity-50"
            disabled={blocked || !!editing || !!draft} onClick={() => {
              change.reset(); setEditing(item.id); setDraft(item.note); input.current?.focus();
            }}><Pencil size={15} /></button>
          <button aria-label="Hapus catatan" className="icon-control size-8 text-rose-700 disabled:opacity-50"
            disabled={blocked || !!editing} onClick={() => setDeleting(item.id)}><Trash2 size={15} /></button>
        </div>}
      </article>)}
      {!editing && !change.isPending && <Pagination page={notes.current_page} last={notes.last_page} setPage={setPage} />}
    </> : query.isLoading ? <LoadingRows label="Memuat catatan admin" /> :
      query.isPaused && <p role="status">Periksa koneksi Anda.</p>}
    {allowed && <form aria-busy={change.isPending} className="space-y-3 rounded-control border border-slate-200 bg-slate-100 p-4" onSubmit={event => {
      event.preventDefault();
      if (!ready) return;
      const body = { note: draft.trim() };
      save(editing ? { action: "edit", noteId: editing, input: body } : { action: "create", input: body });
    }}>
      <label htmlFor="feedback" className="flex items-center gap-2 font-semibold">
        {editing ? <Pencil size={16} aria-hidden /> : <MessageSquarePlus size={17} aria-hidden />}
        {editing ? "Ubah catatan" : "Catatan baru"}
      </label>
      <textarea ref={input} id="feedback" required maxLength={5000} rows={3} value={draft}
        disabled={change.isPending} onChange={e => setDraft(e.target.value)}
        placeholder="Tuliskan catatan atau tanggapan untuk karyawan..."
        className="field block min-h-28 w-full resize-y border-slate-300 bg-white p-3 leading-6 placeholder:text-slate-500 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-60" />
      {uncertain ? <div role="alert" className="text-amber-800">
        Hasil permintaan belum pasti. Periksa catatan tersimpan sebelum mengirim ulang.
        <button type="button" className="ml-2 cursor-pointer underline" disabled={!notes || query.isError || query.isFetching || query.isPaused}
          onClick={() => change.reset()}>Sudah diperiksa</button>
      </div> : change.isError && <Failure error={change.error} />}
      <div className="flex flex-wrap justify-end gap-2">
        {(editing || draft) && <Button variant="secondary" disabled={change.isPending} onClick={cancel}>Batal</Button>}
        <Button type="submit" disabled={!ready}>
          {editing ? <Pencil size={16} aria-hidden /> : <Send size={16} aria-hidden />}
          {change.isPending ? "Memproses…" : editing ? "Simpan perubahan" : "Tambah catatan"}
        </Button>
      </div>
    </form>}
    {deleting && <Modal title="Hapus catatan?" busy={change.isPending} close={() => setDeleting(undefined)}>
      <p className="text-sm">Catatan ini akan dihapus permanen dari laporan.</p>
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="secondary" disabled={change.isPending} onClick={() => setDeleting(undefined)}>Batal</Button>
        <button className="cursor-pointer rounded-xl bg-rose-700 px-4 py-2 text-sm text-white disabled:opacity-50"
          disabled={blocked} onClick={() => save({ action: "delete", noteId: deleting })}>Ya, hapus</button>
      </div>
    </Modal>}
  </section>;
}
