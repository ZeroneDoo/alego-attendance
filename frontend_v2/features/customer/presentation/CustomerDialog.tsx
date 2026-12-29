import { Input } from "@/components/ui/input";
import { NativeSelect as Select } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Building2, Tags, X } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DialogTitle } from "@/components/ui/dialog";
import { DialogFrame } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import { Failure } from "@/components/ui/Failure";
import { sources, statuses, type Category, type Customer, type Match } from "../data/types/customer";
import type { useCustomers } from "./hooks/useCustomers";

export type Selection = ({ kind: "customers"; row?: Customer } | { kind: "customer-categories"; row?: Category })
  & { action?: "archive" | "restore" };

export const field = "field w-full min-w-0 px-3 text-sm";
const group = "grid min-w-0 gap-3 border-t border-border pt-3 sm:grid-cols-2";
const heading = "mb-2 text-sm font-semibold text-primary-dark";
const contacts = { pic: "Nama PIC", whatsapp: "Nomor WhatsApp", email: "Email", instagram: "Instagram",
  tiktok: "TikTok", facebook: "Facebook", website: "Situs web" } as const;

export function Logo({ row, preview }: { row?: Customer; preview?: string }) {
  const src = preview || (row?.has_logo ? "/api/bff/customers/" + row.id + "/logo" : null);
  return src ? <Image unoptimized width={48} height={48} src={src} alt="Logo pelanggan"
    className="size-12 shrink-0 rounded-control border border-border object-cover" /> :
    <Building2 aria-hidden className="size-12 shrink-0 rounded-control bg-pale-green p-3 text-primary-dark"/>;
}

function CustomerFields({ row, categories }: { row?: Customer; categories: Category[] }) {
  const [preview, setPreview] = useState<string>();
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const options = categories.filter(c => !c.archived_at || c.id === row?.category_id);
  if (row && !options.some(c => c.id === row.category_id)) options.push(row.category);

  return <>
    <fieldset className={group}>
      <legend className={heading}>Identitas Pelanggan</legend>
      <div className="flex min-w-0 items-center gap-3 sm:col-span-2">
        <Logo row={row} preview={preview}/>
        <label className="min-w-0">Logo atau foto · JPEG, PNG, WebP hingga 5 MiB
          <input className="mt-1 block w-full text-xs" type="file" name="logo" accept="image/jpeg,image/png,image/webp"
            onChange={e => {
              const file = e.target.files?.[0];
              const invalid = file && (file.size > 5242880 || !["image/jpeg","image/png","image/webp"].includes(file.type));
              e.target.setCustomValidity(invalid ? "Pilih JPEG, PNG atau WebP hingga 5 MiB." : "");
              setPreview(file && !invalid ? URL.createObjectURL(file) : undefined);
            }}/>
        </label>
      </div>
      <label className="sm:col-span-2">Nama pelanggan *
        <Input required name="name" maxLength={160} defaultValue={row?.name} className={field}/></label>
      <label>Kategori *<Select required className={field} name="category_id" defaultValue={row?.category_id ?? ""}>
        <option value="">Pilih kategori</option>
        {options.map(c => <option key={c.id} value={c.id}>{c.name}{c.archived_at && " (arsip)"}</option>)}
      </Select></label>
      <label>Status *<Select required className={field} name="status" defaultValue={row?.status ?? "prospect"}>
        {Object.entries(statuses).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
      </Select></label>
    </fieldset>
    <fieldset className={group}>
      <legend className={heading}>Informasi Kontak</legend>
      {Object.entries(contacts).map(([key,label]) => {
        const type = key === "email" ? "email" : key === "whatsapp" ? "tel" : key === "pic" ? "text" : "url";
        return <label key={key}>{label}<Input className={field} name={key} type={type}
          placeholder={type === "url" ? "https://" : undefined} defaultValue={row?.[key as keyof typeof contacts] ?? ""}/></label>;
      })}
    </fieldset>
    <fieldset className={group}>
      <legend className={heading}>Alamat dan Lokasi</legend>
      <label>Provinsi<Input className={field} name="province" defaultValue={row?.province ?? ""}/></label>
      <label>Kota/Kabupaten<Input className={field} name="city" defaultValue={row?.city ?? ""}/></label>
      <label className="sm:col-span-2">Alamat lengkap<Textarea className={field+" h-auto py-2"} rows={2} name="address" defaultValue={row?.address ?? ""}/></label>
      <label className="sm:col-span-2">Tautan Google Maps<Input className={field} type="url" name="maps_url" placeholder="https://" defaultValue={row?.maps_url ?? ""}/></label>
    </fieldset>
    <fieldset className={group}>
      <legend className={heading}>Informasi Tambahan</legend>
      <label>Sumber pelanggan<Select className={field} name="source" defaultValue={row?.source ?? ""}>
        <option value="">Tidak ditentukan</option>{sources.map(s => <option key={s}>{s}</option>)}
      </Select></label>
      <label className="sm:col-span-2">Catatan<Textarea rows={3} name="notes" className={field+" h-auto py-2"} defaultValue={row?.notes ?? ""}/></label>
    </fieldset>
  </>;
}

export default function CustomerDialog({ selection, categories, save, close }: {
  selection: Selection; categories: Category[]; save: ReturnType<typeof useCustomers>["save"]; close: (saved?: boolean) => void;
}) {
  const { row, action, kind } = selection;
  const [matches, setMatches] = useState<Match[]>([]);
  const busy = useRef(false);
  const category = kind === "customer-categories";
  const Icon = category ? Tags : Building2;
  const verb = action === "archive" ? "Arsipkan" : action ? "Pulihkan" : row ? "Edit" : "Tambah";
  const title = verb + (category ? " kategori pelanggan" : " pelanggan");

  async function submit(form: FormData) {
    if (busy.current) return;
    busy.current = true;
    if (!(form.get("logo") as File | null)?.name) form.delete("logo");
    if (matches.length) form.set("confirm_duplicate","1");
    try {
      const result = await save.mutateAsync(action && row ? { kind, id: row.id, action } : { kind, id: row?.id, form });
      if ("duplicates" in result) setMatches(result.duplicates);
      else close(true);
    } catch {
      // Failure displays server validation without clearing the draft.
    } finally { busy.current = false; }
  }

  if (action && row) return <ConfirmDialog title={title} action={verb} destructive={action==="archive"}
    description={verb+" "+(row.name)+"? Riwayat dan relasi tetap tersimpan."}
    close={()=>close()} busy={save.isPending} confirm={()=>submit(new FormData())}>
    {save.error && <Failure error={save.error}/>}
  </ConfirmDialog>;
  return <DialogFrame close={() => close()} busy={save.isPending} className={category ? "max-w-lg" : "max-w-2xl"}>
    {(dismiss) => <form className="flex min-h-0 flex-col overflow-hidden text-sm" onChange={() => setMatches([])}
      onSubmit={event => { event.preventDefault(); void submit(new FormData(event.currentTarget)); }}>
      <header className="flex shrink-0 items-center gap-3 border-b border-border p-4">
        <Icon className="size-9 rounded-control bg-pale-green p-2 text-primary-dark"/>
        <DialogTitle className="flex-1 text-section font-semibold">{title}</DialogTitle>
        <Button variant="secondary" aria-label="Tutup" disabled={save.isPending} onClick={dismiss}><X size={16}/></Button>
      </header>
      <div className="min-h-0 flex-auto overflow-y-auto">
        <fieldset disabled={save.isPending} className="min-w-0 space-y-5 p-4 sm:p-panel">
          {selection.kind === "customers" ? <CustomerFields row={selection.row} categories={categories}/> :
            <><label className="block">Nama kategori *<Input className={field} required maxLength={120} name="name" defaultValue={selection.row?.name}/></label>
              <label className="block">Deskripsi<Textarea className={field+" h-auto py-2"} rows={3} maxLength={1000} name="description" defaultValue={selection.row?.description ?? ""}/></label></>}
        </fieldset>
        {save.error && <div className="max-h-28 overflow-auto px-4" role="alert"><Failure error={save.error}/></div>}
        {!!matches.length && <div role="alert" className="max-h-32 overflow-auto bg-amber-50 p-3 text-amber-900">
          Data serupa ditemukan. Periksa sebelum menyimpan.
          {matches.map(m => <p className="break-words" key={m.id}>{m.name} · {m.code}</p>)}
        </div>}
      </div>
      <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-border bg-background p-4">
        <Button variant="secondary" disabled={save.isPending} onClick={dismiss}>Batal</Button>
        <Button type="submit" disabled={save.isPending}>{save.isPending ? "Menyimpan…" : matches.length ? "Tetap simpan" : "Simpan"}</Button>
      </footer>
    </form>}
  </DialogFrame>;
}
