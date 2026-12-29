import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import { AlignLeft, Type } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button, primary } from "@/components/ui/button";
import { Failure } from "@/components/ui/Failure";
import { ApiError } from "@/lib/types/api-error";
import type { ReportInput, TodayReport } from "../../data/types/daily-report.type";
import { action, same, valid } from "../eligibility";
import { useSaveReport } from "../hooks/useReports";

const field = "field mt-2 block w-full min-w-0 bg-slate-50 px-3 py-2.5 focus:bg-white disabled:bg-background";
const empty = { title: "", description: "" };

export default function ReportForm({ today, blocked }: { today: TodayReport; blocked: boolean }) {
  const { press } = usePatterns();
  const [draft, setDraft] = useState<ReportInput>();
  const sending = useRef(false);
  const mutation = useSaveReport();
  const mode = action(today);
  const saved = today.report;
  const input = draft ?? saved ?? empty;
  const changed = !same(input, saved);
  const api = mutation.error instanceof ApiError ? mutation.error : null;
  const denied = api && [401, 403].includes(api.status);
  const ambiguous = mutation.isError && (!api || api.status >= 500 || api.status === 408);
  const disabled = !mode || blocked || mutation.isPending || !!denied;
  const canSend = !disabled && valid(input) && changed;
  const errors = api?.errors;
  function change(key: keyof ReportInput, value: string) {
    if (mutation.isError) mutation.reset();
    setDraft({ title: input.title, description: input.description, [key]: value });
  }
  function reset() {
    setDraft(undefined);
    mutation.reset();
  }

  return <div className="space-y-4 text-sm">
    {today.status === "exempt" ? <p role="status" className="rounded-control bg-violet-50 p-3 text-violet-800">Tidak wajib mengirim laporan selama izin aktif.</p> : today.status === "not_checked_in" ? <>
      <p className="rounded-control bg-amber-50 p-3 text-amber-900">Check-in terlebih dahulu untuk mengirim laporan hari ini.</p>
      <Link href="/attendance" className={primary}>Buka absensi</Link>
    </> : !mode && <p role="status" className="rounded-control bg-background p-3 text-slate-700">
      {today.restriction_reason === "deadline_reached" && !today.report ? "Batas waktu pengiriman laporan hari ini telah berakhir." :
        saved ? "Laporan sudah dikirim dan saat ini hanya dapat dibaca." : "Pengiriman belum tersedia."}
    </p>}
    {mutation.isError && (ambiguous ? <p role="alert" className="text-amber-800">
      {blocked ? "Hasil penyimpanan belum dapat dipastikan. Perbarui status sebelum mencoba lagi." :
        same(input, saved) ? "Koneksi terputus. Isi laporan di server sesuai dengan formulir." :
          "Koneksi terputus. Status sudah diperiksa. Tinjau isian sebelum mencoba lagi."}
    </p> : !errors?.title && !errors?.description && <Failure error={mutation.error} />)}
    {saved && (!mode || (draft && changed && mutation.isError)) && <div className="space-y-2 wrap-anywhere">
      <h3 className="font-semibold">{saved.title}</h3>
      <p className="whitespace-pre-wrap leading-6">{saved.description}</p>
    </div>}
    {(mode || (draft && changed)) && <form className="space-y-4" onSubmit={event => {
      event.preventDefault();
      if (!canSend || sending.current) return;
      sending.current = true;
      mutation.mutate({ input: { title: input.title.trim(), description: input.description.trim() }, report: saved?.id }, {
        onSuccess: () => {
          setDraft(undefined);
          toast.success(saved ? "Laporan diperbarui." : "Laporan dikirim.");
        },
        onSettled: () => { sending.current = false; },
      });
    }}>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-primary-dark">Isi laporan</h3>
      {!mode && draft && <p role="status">Draf belum disimpan. Pengiriman sedang terkunci.</p>}
      <div>
        <label htmlFor="report-title" className="flex items-center gap-2 text-label font-medium [&>svg]:text-primary-dark"><Type size={16} aria-hidden className="text-emerald-600"/>Judul laporan</label>
        <Input id="report-title" className={field} required maxLength={255} readOnly={!mode}
          disabled={mutation.isPending} value={input.title} onChange={e => change("title", e.target.value)}
          aria-invalid={!!errors?.title} aria-describedby="title-error" />
        <p id="title-error" role="alert" className="text-rose-700">{errors?.title?.join(" ")}</p>
      </div>
      <div>
        <label htmlFor="report-description" className="flex items-center gap-2 text-label font-medium [&>svg]:text-primary-dark"><AlignLeft size={16} aria-hidden className="text-emerald-600"/>Deskripsi</label>
        <Textarea id="report-description" className={field} required maxLength={10000} rows={6}
          disabled={mutation.isPending} readOnly={!mode} value={input.description}
          onChange={e => change("description", e.target.value)} aria-invalid={!!errors?.description}
          aria-describedby="description-error" />
        <p id="description-error" role="alert" className="text-rose-700">{errors?.description?.join(" ")}</p>
      </div>
      <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
        <Button variant="secondary" disabled={!draft || mutation.isPending} onClick={reset}>Batal</Button>
        <motion.button {...press} className={primary} type="submit" disabled={!canSend}>
          {mutation.isPending ? "Menyimpan…" : saved ? "Simpan perubahan" : "Kirim laporan"}
        </motion.button>
      </div>
    </form>}
  </div>;
}
