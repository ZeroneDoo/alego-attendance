import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect as Select } from "@/components/ui/native-select";
import type { Actor } from "@/features/activity/data/types/activity";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Briefcase, Building2, CalendarDays, Flag, Search, Star, Tag, Target as Goal, Users, X } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DialogTitle } from "@/components/ui/dialog";
import { DialogFrame } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import { Failure } from "@/components/ui/Failure";
import { SearchPicker } from "@/features/shared/presentation/EmployeePicker";
import { useDebounce } from "@/features/shared/presentation/hooks/useDebounce";
import { priorities, type Category, type Choice, type Target } from "../data/types/target";
import { useTargetChoices, type useTargets } from "./hooks/useTargets";

export const icons = { Target: Goal, Briefcase, Building2, CalendarDays, Flag, Users, Star, Tag };
export const field = "field min-w-0 w-full px-3 text-sm";
export type Selection = ({ kind: "targets"; row?: Target } | { kind: "target-categories"; row?: Category })
  & { action?: "archive" | "restore" };

export function Picker({ user, kind, choose, close }: {
  user: Actor;
  kind: "employee" | "customer"; choose: (row: Choice) => void; close: () => void;
}) {
  const [input, setInput] = useState("");
  const search = useDebounce(input.trim());
  const query = useTargetChoices(user, kind, search);
  const noun = kind === "employee" ? "karyawan" : "pelanggan";
  return <SearchPicker single title={"Pilih " + noun} label={"Cari nama atau kode " + noun}
    close={close} input={input} setInput={setInput} query={query}
    rows={query.data?.pages.flatMap(p=>p.data)} loading={query.isLoading || input.trim() !== search}
    choose={(name,id) => { if (id) choose({name,id}); close(); }}/>;
}

const section = "grid min-w-0 gap-3 border-t border-border pt-2 sm:grid-cols-2";
const legend = "pr-2 text-sm font-semibold text-primary-dark";

function TargetFields({ row, categories, employee, user }: { user: Actor; row?: Target; categories: Category[]; employee: boolean }) {
  const [customer, setCustomer] = useState<Choice | null>(row?.customer ?? null);
  const [members, setMembers] = useState<Choice[]>(row?.members ?? []);
  const [picker, pick] = useState<"employee" | "customer">();
  const [preview, setPreview] = useState<string>();
  useEffect(()=>()=>{ if (preview) URL.revokeObjectURL(preview); },[preview]);
  const options = categories.filter(c=>!c.archived_at || c.id===row?.category_id);
  if (row?.category && !options.some(c=>c.id===row.category_id)) options.push(row.category);
  const cover = preview || (row?.has_cover ? "/api/bff/targets/"+row.id+"/cover" : null);
  const today = new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Jakarta"}).format(new Date());

  return <>
    <fieldset className={section}>
      <legend className={legend}>Informasi Target</legend>
      <label className="sm:col-span-2">Judul *<Input className={field} name="title" required maxLength={255} defaultValue={row?.title}/></label>
      <label className="sm:col-span-2">Deskripsi<Textarea name="description" className={field+" h-auto py-2"} rows={2} maxLength={10000} defaultValue={row?.description ?? ""}/></label>
    </fieldset>
    <fieldset className={section}>
      <legend className={legend}>Pelanggan dan Kategori</legend>
      <div className="min-w-0">Pelanggan
        <input type="hidden" name="customer_id" value={customer?.id ?? ""}/>
        <div className="flex items-center gap-1">
          <Button variant="secondary" className="min-w-0 flex-1" onClick={()=>pick("customer")}><Search size={15}/>
            <span className="truncate">{customer?.name ?? "Pilih pelanggan"}</span></Button>
          {customer && <Button variant="secondary" aria-label="Lepas pelanggan" onClick={()=>setCustomer(null)}><X size={16}/></Button>}
        </div>
      </div>
      <label>Kategori<Select name="category_id" className={field} defaultValue={row?.category_id ?? ""}>
        <option value="">Tanpa kategori</option>{options.map(c=><option key={c.id} value={c.id}>{c.name}{c.archived_at && " (arsip)"}</option>)}
      </Select></label>
    </fieldset>
    <fieldset className={section}>
      <legend className={legend}>Jadwal dan Prioritas</legend>
      <label>Mulai *<input type="date" required className={field} name="start_date" defaultValue={row?.start_date ?? today}/></label>
      <label>Tenggat<input type="date" className={field} name="end_date" defaultValue={row?.end_date ?? ""}/></label>
      <label>Prioritas<Select className={field} name="priority" defaultValue={row?.priority ?? "normal"}>
        {Object.entries(priorities).map(([k,v])=><option key={k} value={k}>{v}</option>)}
      </Select></label>
    </fieldset>
    <fieldset className={section}>
      <legend className={legend}>Anggota Target</legend>
      <input type="hidden" name="employee_ids" value={JSON.stringify(members.map(m=>m.id))}/>
      {employee && !row && <p className="text-xs text-muted sm:col-span-2">Anda otomatis menjadi anggota sebagai pembuat.</p>}
      <div className="flex flex-wrap gap-2 sm:col-span-2">{members.map(m=>
        <span className="inline-flex items-center gap-2 rounded-control bg-pale-green px-2 py-1 text-primary-dark" key={m.id}>
          {m.name}{row?.members.find(a=>a.id===m.id)?.creator ? " · Pembuat" :
          <button type="button" aria-label={"Lepas "+m.name} onClick={()=>setMembers(members.filter(a=>a.id!==m.id))}><X size={15}/></button>}
        </span>)}
        <Button variant="secondary" onClick={()=>pick("employee")}><Users size={16}/>Tambah anggota</Button>
      </div>
    </fieldset>
    <fieldset className={section}>
      <legend className={legend}>Cover Target</legend>
      {cover && <Image unoptimized alt="Pratinjau sampul" width={320} height={128} className="h-28 w-full rounded-control object-cover" src={cover}/>}
      <label>JPEG, PNG atau WebP hingga 5 MiB
        <input className="mt-2 block w-full text-xs" type="file" name="cover" accept="image/jpeg,image/png,image/webp"
          onChange={event=>{
            const file = event.target.files?.[0];
            const invalid = file && (file.size>5242880 || !["image/png","image/jpeg","image/webp"].includes(file.type));
            event.target.setCustomValidity(invalid ? "Pilih gambar hingga 5 MiB." : "");
            setPreview(file && !invalid ? URL.createObjectURL(file) : undefined);
          }}/>
      </label>
    </fieldset>
    {picker && createPortal(<Picker user={user} kind={picker} close={()=>pick(undefined)}
      choose={item=>picker==="customer" ? setCustomer(item) : setMembers(prev=>prev.some(m=>m.id===item.id)?prev:[...prev,item])}/>,document.body)}
  </>;
}

function CategoryFields({row}:{row?:Category}) {
  const [icon, setIcon] = useState(row?.icon ?? "Target");
  const Icon = icons[icon as keyof typeof icons] ?? Goal;
  return <>
    <label className="block">Nama kategori *<Input required className={field} name="name" maxLength={100} defaultValue={row?.name}/></label>
    <label className="block">Warna<input required className={field} type="color" name="color" defaultValue={row?.color ?? "#059669"}/></label>
    <label className="block">Ikon<span className="flex items-center gap-2"><Icon size={20}/>
      <Select className={field} name="icon" value={icon} onChange={e=>setIcon(e.target.value)}>
        {Object.keys(icons).map((key,i)=><option value={key} key={key}>{["Target","Tas kerja","Gedung","Kalender","Bendera","Tim","Bintang","Label"][i]}</option>)}
      </Select></span></label>
  </>;
}

export function TargetDialog({selection, api, close}:{
  selection: Selection; api: ReturnType<typeof useTargets>; close: (saved?:boolean)=>void;
}) {
  const busy = useRef(false);
  const { save } = api;
  const { row, kind, action } = selection;
  const category = kind==="target-categories";
  const verb = action==="archive" ? "Arsipkan" : action ? "Pulihkan" : row ? "Edit" : "Tambah";
  const title = verb + (category ? " kategori Target" : " Target");
  async function submit(form: FormData) {
    if (busy.current) return;
    busy.current=true;
    const revision = selection.kind==="targets" ? selection.row?.revision : undefined;
    if (revision) form.set("revision",String(revision));
    if (!(form.get("cover") as File | null)?.name) form.delete("cover");
    try {
      await save.mutateAsync(action && row ? { kind,id:row.id,action,revision } : { kind,id:row?.id,form });
      close(true);
    } catch {
      // Keep the draft open and display the mutation error.
    } finally { busy.current=false; }
  }
  if (action && row) return <ConfirmDialog title={title} action={verb} destructive={action==="archive"}
    description={verb+" "+("title" in row ? row.title : row.name)+"? Riwayat dan relasi tetap tersimpan."}
    close={()=>close()} busy={save.isPending} confirm={()=>submit(new FormData())}>
    {save.error && <Failure error={save.error}/>}
  </ConfirmDialog>;
  return <DialogFrame close={()=>close()} busy={save.isPending} className={category ? "max-w-lg" : "max-w-2xl"}>
    {(dismiss)=><form className="flex min-h-0 flex-col overflow-hidden text-sm" onSubmit={e=>{e.preventDefault();void submit(new FormData(e.currentTarget));}}>
      <header className="flex shrink-0 items-center gap-3 border-b border-border p-4">
        <Goal className="size-9 rounded-control bg-pale-green p-2 text-primary-dark"/>
        <DialogTitle className="flex-1 text-section font-semibold">{title}</DialogTitle>
        <Button variant="secondary" aria-label="Tutup" disabled={save.isPending} onClick={dismiss}><X size={16}/></Button>
      </header>
      <div className="min-h-0 flex-auto overflow-y-auto">
        <fieldset disabled={save.isPending} className="min-w-0 space-y-5 p-4 sm:p-panel">
          {selection.kind==="target-categories" ? <CategoryFields row={selection.row}/> :
            <TargetFields user={api.user} row={selection.row} employee={!api.manage} categories={api.categories.data ?? []}/>}
        </fieldset>
        {save.error && <div role="alert" className="max-h-28 overflow-auto px-4"><Failure error={save.error}/></div>}
      </div>
      <footer className="flex shrink-0 justify-end gap-2 border-t border-border bg-background p-4">
        <Button variant="secondary" disabled={save.isPending} onClick={dismiss}>Batal</Button>
        <Button type="submit" disabled={save.isPending}>{save.isPending ? "Menyimpan…" : "Simpan"}</Button>
      </footer>
    </form>}
  </DialogFrame>;
}
