import { NativeSelect as Select } from "@/components/ui/native-select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { CalendarDays, CalendarPlus, Check, Pencil, Save, Trash2, X } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Button, primary } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DialogTitle } from "@/components/ui/dialog";
import { DialogFrame } from "@/components/ui/Modal";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { usePatterns } from "@/components/ui/motion";
import { ApiError } from "@/lib/types/api-error";
import type { Holiday } from "../data/types/calendar";
import { useHolidays, useWeek } from "./useCalendar";

const names = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const field = "field mt-1 w-full min-w-0 px-3";
const heading = "flex items-center gap-2 text-section font-semibold";
const icon = "rounded-control bg-pale-green p-2 text-primary-dark";
const dateLabel = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" });

function Feedback({ error, retry }: { error: Error | null; retry: () => void }) {
  return error ? <div role="alert" className="space-y-2"><p>{error.message}</p>
    <Button variant="secondary" onClick={retry}>Coba lagi</Button></div> :
    <LoadingRegion label="Memuat kalender"><Skeleton className="h-32 w-full" /></LoadingRegion>;
}

export function WeekPanel({ user }: { user: number }) {
  const { query, save } = useWeek(user);
  const { press, fadeUp } = usePatterns();
  const [draft, setDraft] = useState<number[]>();
  const days = draft ?? query.data?.days ?? [];
  return <motion.section {...fadeUp} className="panel max-w-2xl space-y-5 p-4 text-sm sm:p-panel">
    <h2 className={heading}><span className={icon}><CalendarDays size={18} /></span>Hari kerja mingguan</h2>
    {!query.data || query.error ? <Feedback error={query.error} retry={query.refetch} /> : <>
      <p className="text-muted">Berlaku mulai hari ini (WIB). Hari libur perusahaan tetap dikecualikan.</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {names.map((name, index) => {
          const day = index + 1;
          const active = days.includes(day);
          return <motion.button key={day} {...press} aria-pressed={active} disabled={save.isPending}
            className={"flex cursor-pointer items-center justify-between rounded-control border px-3 py-3 font-medium " +
              (active ? "border-primary bg-pale-green text-primary-dark" : "border-border text-muted hover:bg-background")}
            onClick={() => {
              save.reset();
              setDraft(active ? days.filter(n => n !== day) : [...days, day].sort());
            }}>{name}{active && <Check size={16} />}</motion.button>;
        })}
      </div>
      <p aria-live="polite">{days.length ? days.length + " hari kerja per minggu" : "Pilih minimal satu hari kerja."}</p>
      {save.error && <p role="alert" className="text-red-700">{save.error instanceof ApiError && save.error.errors ? Object.values(save.error.errors).flat()[0] : save.error.message}</p>}
      <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
        <Button variant="secondary" disabled={!draft || save.isPending} onClick={() => { setDraft(undefined); save.reset(); }}>Batal</Button>
        <motion.button {...press} className={primary} disabled={!days.length || days.join() === query.data.days.join() || save.isPending}
          onClick={() => save.mutate(days, { onSuccess: () => { setDraft(undefined); toast.success("Hari kerja disimpan."); } })}>
          <Save size={16} />{save.isPending ? "Menyimpan…" : "Simpan perubahan"}</motion.button>
      </div>
    </>}
  </motion.section>;
}

type Dialog = { kind: "create" } | { kind: "edit" | "delete"; holiday: Holiday };

export function HolidayPanel({ user }: { user: number }) {
  const { fadeUp, press } = usePatterns();
  const [year, setYear] = useState(() => Number(new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date())));
  const [dialog, open] = useState<Dialog>();
  const { query, save } = useHolidays(user, year);
  const data = query.data;
  const item = dialog && dialog.kind !== "create" ? dialog.holiday : undefined;
  const deleting = dialog?.kind === "delete";
  const close = () => { open(undefined); save.reset(); };
  const errors = save.error instanceof ApiError && save.error.errors;
  return <motion.section {...fadeUp} className="panel space-y-4 p-4 text-sm sm:p-panel">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className={heading}><span className={icon}><CalendarDays size={18} /></span>Hari libur perusahaan</h2>
      <div className="flex flex-wrap items-center gap-2">
        <Select aria-label="Tahun" className="field px-3" value={year} onChange={e => setYear(Number(e.target.value))}>
          {Array.from({ length: 11 }, (_, i) => year - 5 + i).filter(y => y >= 1000 && y <= 9999).map(y => <option key={y}>{y}</option>)}
        </Select>
        <motion.button {...press} disabled={!data || !!query.error} className={primary} onClick={() => open({ kind: "create" })}>
          <CalendarPlus size={16} />Tambah hari libur</motion.button>
      </div>
    </div>
    {!data || query.error ? <Feedback error={query.error} retry={query.refetch} /> :
      !data.items.length ? <p role="status" className="border-t border-border py-8 text-center text-muted">Belum ada hari libur pada tahun {year}.</p> :
      <div className="overflow-x-auto"><table className="w-full table-fixed text-left">
        <thead className="bg-background text-xs text-muted"><tr>
          <th className="p-3">Hari libur</th><th className="hidden p-3 sm:table-cell">Tanggal</th>
          <th className="hidden p-3 md:table-cell">Deskripsi</th><th className="w-24 p-3 text-right">Aksi</th>
        </tr></thead>
        <tbody>{data.items.map(row => {
          const label = dateLabel.format(new Date(row.date));
          return <tr key={row.id} className="border-b border-border">
            <td className="break-words p-3 font-medium">{row.name}<div className="text-xs text-muted sm:hidden">{label}</div>
              <div className="text-xs font-normal text-muted md:hidden">{row.description}</div></td>
            <td className="hidden p-3 sm:table-cell">{label}</td>
            <td className="hidden break-words p-3 md:table-cell">{row.description || "—"}</td>
            <td className="text-right">{row.date < data.today ? <span className="text-xs text-muted">Riwayat</span> : <>
              <motion.button {...press} aria-label={"Ubah " + row.name} className="cursor-pointer rounded-control p-2 text-primary-dark hover:bg-pale-green" onClick={() => open({ kind: "edit", holiday: row })}><Pencil size={16} /></motion.button>
              <motion.button {...press} aria-label={"Hapus " + row.name} className="cursor-pointer rounded-control p-2 text-red-700 hover:bg-red-50" onClick={() => open({ kind: "delete", holiday: row })}><Trash2 size={16} /></motion.button>
            </>}</td>
          </tr>;
        })}</tbody>
      </table></div>}
    {deleting && item ? <ConfirmDialog title="Hapus hari libur?" action="Hapus" busy={save.isPending} close={close}
      description={"Hapus "+item.name+" pada "+dateLabel.format(new Date(item.date))+"? Jadwal mingguan akan berlaku kembali."}
      confirm={()=>save.mutate({id:item.id,fields:null},{onSuccess:()=>{toast.success("Hari libur dihapus.");close();}})}>
      {save.error && <p role="alert" className="text-destructive">{save.error.message}</p>}
    </ConfirmDialog> : dialog && <DialogFrame close={close} busy={save.isPending} className="max-w-md">
      {(dismiss) => <form className="flex min-h-0 flex-col [&>header]:shrink-0 [&>footer]:shrink-0" onSubmit={e => {
        e.preventDefault();
        if (save.isPending) return;
        const form = new FormData(e.currentTarget);
        const date = String(form.get("date"));
        save.mutate({ id: item?.id,
          fields: { date, name: String(form.get("name")).trim(), description: String(form.get("description")).trim() || null } },
          { onSuccess: () => {
            setYear(Number(date.slice(0, 4)));
            toast.success("Hari libur disimpan.");
            close();
          } });
      }}>
        <header className="flex items-center gap-3 border-b border-border px-5 py-4">
          <span className={icon}><CalendarDays size={20} /></span>
          <DialogTitle className="flex-1 text-section font-semibold">{item ? "Ubah" : "Tambah"} hari libur</DialogTitle>
          <button type="button" disabled={save.isPending} aria-label="Tutup" onClick={dismiss}><X size={18}/></button>
        </header>
        <div className="min-h-0 space-y-4 overflow-y-auto p-5 text-sm">
          <fieldset className="grid min-w-0 gap-4 text-label font-medium" disabled={save.isPending}>
              <label>Nama hari libur<Input name="name" required maxLength={120} className={field} defaultValue={item?.name} /></label>
              <label className="min-w-0">Tanggal (WIB)<input type="date" name="date" required min={data?.today} max="9999-12-31" className={field} defaultValue={item?.date} /></label>
              <label>Deskripsi (opsional)<Textarea name="description" className={field + " min-h-24 py-2"} maxLength={500} defaultValue={item?.description ?? ""} /></label>
            </fieldset>
          {save.error && <p role="alert" className="text-red-700">{errors && Object.values(errors).flat()[0] || save.error.message}</p>}
        </div>
        <footer className="flex justify-end gap-2 border-t border-border bg-background px-5 py-3">
          <Button variant="secondary" disabled={save.isPending} onClick={dismiss}>Batal</Button>
          <motion.button {...press} type="submit" disabled={save.isPending} className={primary}>
            {save.isPending ? "Memproses…" : "Simpan"}
          </motion.button>
        </footer>
      </form>}
    </DialogFrame>}
  </motion.section>;
}
