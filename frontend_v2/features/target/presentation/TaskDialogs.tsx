import { Checkbox } from "@/components/ui/checkbox";
import { NativeSelect as Select } from "@/components/ui/native-select";
import { Input } from "@/components/ui/input";
import {useId,useRef,useState,type ReactNode} from "react";
import {ArrowLeft,History,X,ListChecks,ListTree,Pencil} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AppSheet } from "@/components/ui/AppSheet";
import { SheetTitle } from "@/components/ui/sheet";
import {Modal} from "@/components/ui/Modal";
import {ActivityTimeline} from "@/features/activity/presentation/ActivityTimeline";
import {Button} from "@/components/ui/button";
import {Skeleton} from "@/components/ui/Skeleton";
import {field} from "./TargetDialog";
import {canManageLabel,taskAccess,type Status} from "../data/types/task";
import {InlineFields,Menu,Progress,QuickAdd,type Panel,type RowProps} from "./TaskRows";
import type {useTasks} from "./hooks/useTasks";

type Props=RowProps & {close:()=>void;children:ReactNode};

function TextProperty({task,workspace:w,name}:RowProps & {name:"title"|"description"}){
  const [draft,set]=useState<{value:string;revision:number}>();
  const title=name==="title";
  const label=title?"Judul":"Deskripsi";
  const editable=!w.trash&&taskAccess(w.target,task,w.user).edit;
  if(!draft||!editable) return <button disabled={!editable||w.busy}
    className={"group flex w-full items-start justify-between gap-2 whitespace-pre-wrap rounded-control text-left wrap-anywhere enabled:hover:text-primary-dark "+(title?"text-xl font-semibold":"text-sm "+(task.description?"":"text-muted"))}
    onClick={()=>set({value:task[name]??"",revision:w.revision})}>
    {task[name]||(editable?"Tambahkan deskripsi…":"Tanpa deskripsi")}
    {editable&&<Pencil size={15} className="shrink-0 text-muted group-hover:text-primary-dark"/>}
  </button>;
  const stale=draft.revision!==w.revision;
  return <form className="space-y-2" onSubmit={async e=>{
    e.preventDefault();
    const value=draft.value.trim();
    if(stale||(!value&&title))return;
    if(value===(task[name]??"")||await w.run({action:"edit",id:task.id,fields:title?{title:value}:{description:value||null}},draft.revision)) set(undefined);
  }}>
    <textarea autoFocus required={title} aria-label={label} maxLength={title?255:10000} rows={title?2:5}
      className="w-full rounded-control border border-border p-3 focus:ring-2 focus:ring-emerald-600"
      value={draft.value} disabled={w.busy} onChange={e=>set({...draft,value:e.target.value})}/>
    {stale&&<div role="alert" className="space-y-1 text-amber-800">
      <p className="wrap-anywhere">Data berubah. {label} terbaru · {task[name]||"Kosong"}</p>
      <Button variant="secondary" onClick={()=>set({...draft,revision:w.revision})}>Gunakan draf saya</Button>
    </div>}
    <div className="flex gap-2">
      <Button disabled={w.busy||stale||(title&&!draft.value.trim())} type="submit">Simpan</Button>
      <Button disabled={w.busy} variant="secondary" onClick={()=>set(undefined)}>Batal</Button>
    </div>
  </form>;
}

export function TaskDrawer({task:t,workspace:w,close,children}:Props){
  const activity=useRef<HTMLElement>(null);
  const access=taskAccess(w.target,t,w.user);

  const subs=w.tree.get(t.id)??[];
  const parent=t.parent_id ? w.tree.get(0)?.find(row=>row.id===t.parent_id) : undefined;
  return <AppSheet close={close} busy={w.busy} className="h-dvh w-full gap-0 overflow-hidden bg-card sm:max-w-[1120px]">
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 items-center gap-2 border-b border-border bg-card px-4 py-3">
        {parent && <button className="rounded-control p-2 text-primary-dark hover:bg-pale-green" disabled={w.busy}
          aria-label={"Kembali ke "+parent.title} onClick={()=>w.open(parent,"detail")}><ArrowLeft size={18}/></button>}
        <SheetTitle className="min-w-0 flex-1 truncate font-semibold">{t.parent_id?"Subtugas":"Tugas"} · {t.code}</SheetTitle>
        <button className="inline-flex items-center gap-1 rounded-control p-2 text-xs font-medium text-primary-dark hover:bg-pale-green lg:hidden"
          onClick={()=>{activity.current?.focus({preventScroll:true});activity.current?.scrollIntoView({block:"start"});}}>
          <History size={15}/>Aktivitas
        </button>
        {!w.trash && <Menu task={t} workspace={w}/>}
        <button className="rounded-control p-2 hover:bg-background" disabled={w.busy} aria-label="Tutup" onClick={close}><X size={20}/></button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-1 lg:overflow-hidden">
      <section aria-label="Informasi tugas" className="min-w-0 space-y-4 p-4 text-sm sm:p-panel lg:overflow-y-auto lg:overscroll-contain">
        {children}
        <TextProperty task={t} workspace={w} name="title"/>
        <p className="text-xs text-muted">Pembuat · {t.created_by===w.user.id?"Anda":t.created_by===w.target.created_by?w.target.creator?.name ?? "Tidak tersedia":"Pengguna #"+t.created_by}</p>
        <div className="border-y border-border py-3"><InlineFields task={t} workspace={w} drawer/></div>
        <h3 className="font-semibold">Deskripsi</h3>
        <TextProperty task={t} workspace={w} name="description"/>
        {w.trash && <p>Dihapus pengguna #{t.deleted_by} · {t.deleted_at && new Date(t.deleted_at).toLocaleString("id-ID",{timeZone:"Asia/Jakarta"})} WIB</p>}
        {!t.parent_id && <>
          <h3 className="flex flex-wrap items-center gap-2 font-semibold"><ListTree size={16}/>Subtugas <Progress task={t}/></h3>
          {!!t.children_total && t.progress_percent!=null && <progress className="block h-1.5 w-full accent-emerald-600" aria-label="Progres subtugas" max={100} value={t.progress_percent}/>}
          {!subs.length && <p className="text-xs text-muted">Belum ada subtugas.</p>}
          {subs.map(s=><div key={s.id} className="flex items-center gap-2">
            <Checkbox aria-label={"Selesai "+s.title} checked={s.status==="completed"}
              disabled={w.trash||w.busy||!taskAccess(w.target,s,w.user).move}
              onCheckedChange={checked=>{const status:Status=checked===true?"completed":"in_progress";w.run({action:"move",id:s.id,fields:{status}});}}/>
            <button className="min-w-0 break-words text-left hover:text-primary-dark" onClick={()=>w.open(s,"detail")}>{s.code} · {s.title}</button>
          </div>)}
          {!w.trash && access.write && <QuickAdd parent={t.id} workspace={w}/>}
        </>}
        {w.trash && access.remove && <Button disabled={w.busy} onClick={()=>w.open(t,"restore")}>Pulihkan</Button>}
      </section>
      <aside ref={activity} tabIndex={-1} aria-label="Aktivitas tugas" className="min-w-0 border-t border-border bg-background p-3 sm:p-4 lg:min-h-0 lg:overflow-hidden lg:overscroll-contain lg:border-t-0 lg:border-l">
        <ActivityTimeline context={{kind:"target",target:w.target,task:t,trash:w.trash}}/>
      </aside>
      </div>
    </div>
  </AppSheet>;
}

const titles={labels:"Label Target",assign:"Anggota tugas",delete:"Pindahkan ke Sampah",restore:"Pulihkan tugas",duplicate:"Duplikat tugas",hierarchy:"Ubah hierarki"};
type DialogProps=Props & {panel:Exclude<Panel,"detail">;labels:ReturnType<typeof useTasks>["labels"]};

export function TaskDialog({workspace:w,task:t,panel,labels,close,children}:DialogProps){
  const [ids,setIds]=useState(()=>(panel==="assign"?t.assignees:t.labels).map(v=>v.id));
  const roots=w.tree.get(0)?.filter(r=>r.id!==t.id)??[];
  const subs=w.tree.get(t.id)??[];
  const formId=useId();
  const picking=panel==="assign"||panel==="labels";
  const canSelect=panel==="assign"||taskAccess(w.target,t,w.user).edit;
  const [labelId,selectLabel]=useState(0);
  const [confirming,confirmDelete]=useState(false);
  const manageable=labels.data?.labels.filter(l=>canManageLabel(w.target,l,w.user))??[];
  const selected=manageable.find(l=>l.id===labelId);
  const actions=(label:string,disabled=false)=><>
    <Button variant="secondary" disabled={w.busy} onClick={close}>Batal</Button>
    <Button type="submit" form={formId} loading={w.busy} disabled={disabled}>{label}</Button>
  </>;
  if(panel==="delete" || panel==="restore" || panel==="duplicate") return <ConfirmDialog
    title={titles[panel]} action={titles[panel]} destructive={panel==="delete"} description={t.code+" · "+t.title}
    busy={w.busy} close={close} confirm={async()=>{await w.run({action:panel,id:t.id});}}>
    {children}
      {panel==="delete" && <p>Tugas dan {subs.length} subtugas aktif akan dipindahkan ke Sampah.</p>}
      {panel==="duplicate" && <p>Salin tugas dan {subs.length} subtugas aktif tanpa riwayat dan aktivitas?</p>}
      {panel==="restore" && <p>Hanya subtugas yang dihapus bersamaan yang ikut dipulihkan. Pulihkan induk terlebih dahulu jika masih di Sampah.</p>}
      {subs.length>0 && <div className="space-y-1 text-sm">
        {panel==="restore" && <p className="text-muted">Subtugas di Sampah, termasuk yang dihapus terpisah</p>}
        {subs.map(s=><p key={s.id}>{s.code} · {s.title}</p>)}
      </div>}
  </ConfirmDialog>;
  return <Modal footer={picking ? canSelect && actions("Simpan",panel==="labels"&&!labels.data) : actions(titles[panel])}
    icon={ListChecks} title={titles[panel]} description={t.code+" · "+t.title} close={close} busy={w.busy}>
    {!confirming && children}
    {picking?<form id={formId} className="space-y-3 text-sm" onSubmit={e=>{
      e.preventDefault();
      if(!canSelect) return;
      w.run(panel==="assign"?{action:"assign",id:t.id,fields:{assignee_ids:ids}}:{action:"edit",id:t.id,fields:{label_ids:ids}});
    }}>
      {panel==="labels" && !labels.data && (labels.isError?<Button onClick={()=>labels.refetch()}>Muat ulang label</Button>:<Skeleton className="h-16"/>)}
      <ScrollArea className="[&>[data-slot=scroll-area-viewport]]:max-h-[40dvh]">
        {(panel==="assign"?w.target.members:labels.data?.labels??[]).map(item=><label key={item.id} className="flex cursor-pointer items-center gap-2 rounded-control p-2 hover:bg-background">
          <Checkbox disabled={!canSelect||w.busy} checked={ids.includes(item.id)} onCheckedChange={checked=>setIds(checked===true?[...ids,item.id]:ids.filter(id=>id!==item.id))}/>
          {"color" in item && <span className="size-3 rounded-full" style={{backgroundColor:item.color}}/>}{item.name}
        </label>)}
        {panel==="assign"&&!w.target.members.length && "Belum ada anggota Target."}
      </ScrollArea>
    </form>:<form id={formId} className="space-y-4 text-sm" onSubmit={e=>{
      e.preventDefault();
      if(panel==="hierarchy") w.run({action:panel,id:t.id,fields:{parent_id:t.parent_id?null:Number(new FormData(e.currentTarget).get("parent"))}});

    }}>
      {panel==="hierarchy" && (t.parent_id?<p>Jadikan tugas utama?</p>:<label>Tugas utama
        <Select required name="parent" className={field}><option value="">Pilih tugas utama</option>
          {roots.map(r=><option value={r.id} key={r.id}>{r.code} · {r.title}</option>)}
        </Select></label>)}
    </form>}
    {panel==="labels" && <form className="space-y-2 border-t border-border pt-3 text-sm" onSubmit={e=>{
      e.preventDefault();
      const data=new FormData(e.currentTarget);
      const fields={name:String(data.get("name")).trim(),color:String(data.get("color"))};
      if(!confirming) w.run(selected?{action:"editLabel",id:selected.id,fields}:{action:"label",fields});
    }}>
      <label>Kelola label untuk seluruh Target
        <Select className={field} disabled={w.busy} value={labelId} onChange={e=>{selectLabel(Number(e.target.value));confirmDelete(false);}}>
          <option value={0}>Buat label baru</option>
          {manageable.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}
        </Select>
      </label>
      {confirming && selected && <ConfirmDialog title="Hapus label?" action="Ya, hapus label"
        description={"Hapus label “"+selected.name+"” dari semua tugas termasuk Sampah? Tugas tetap tersimpan."}
        busy={w.busy} close={()=>confirmDelete(false)} confirm={async()=>{await w.run({action:"deleteLabel",id:selected.id});}}>
        {children}
      </ConfirmDialog>}
      <fieldset key={selected?.id??0} disabled={w.busy} className="space-y-2">
        <div className="flex items-center gap-2">
          <Input required name="name" aria-label="Nama label" defaultValue={selected?.name} maxLength={100} placeholder="Nama label" className={field}/>
          <input type="color" name="color" aria-label="Warna label" defaultValue={selected?.color??"#059669"}/>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {selected && <Button variant="secondary" onClick={()=>confirmDelete(true)}>Hapus label</Button>}
          <Button type="submit">{selected?"Perbarui label":"Buat label"}</Button>
        </div>
      </fieldset>
    </form>}
  </Modal>;
}
