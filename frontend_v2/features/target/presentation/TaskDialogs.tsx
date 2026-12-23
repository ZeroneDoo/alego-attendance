import {useRef,useState,type ReactNode} from "react";
import {ArrowLeft,History,X,ListChecks} from "lucide-react";
import {DialogFrame,Modal} from "@/components/ui/Modal";
import {ActivityTimeline} from "@/features/activity/presentation/ActivityTimeline";
import {Button} from "@/components/ui/Button";
import {Skeleton} from "@/components/ui/Skeleton";
import {field} from "./TargetDialog";
import {canManageLabel,taskAccess,type Status} from "../data/types/task";
import {InlineFields,Menu,Progress,QuickAdd,type Panel,type RowProps} from "./TaskRows";
import type {useTasks} from "./hooks/useTasks";

type Props=RowProps & {close:()=>void;children:ReactNode};

export function TaskDrawer({task:t,workspace:w,close,children}:Props){
  const activity=useRef<HTMLElement>(null);
  const access=taskAccess(w.target,t,w.user);
  const editable=!w.trash && access.edit;
  const subs=w.tree.get(t.id)??[];
  const parent=t.parent_id ? w.tree.get(0)?.find(row=>row.id===t.parent_id) : undefined;
  return <DialogFrame close={close} busy={w.busy} className="m-0! ml-auto! h-dvh max-h-dvh! w-full! max-w-[1120px] overflow-hidden rounded-none!">
    {(dismiss,titleId)=><div className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 items-center gap-2 border-b border-border bg-card px-4 py-3">
        {parent && <button className="rounded-control p-2 text-primary-dark hover:bg-pale-green" disabled={w.busy}
          aria-label={"Kembali ke "+parent.title} onClick={()=>w.open(parent,"detail")}><ArrowLeft size={18}/></button>}
        <h2 id={titleId} className="flex-1 font-semibold">{t.parent_id?"Subtugas":"Tugas"} · {t.code}</h2>
        <button className="inline-flex items-center gap-1 rounded-control p-2 text-xs font-medium text-primary-dark hover:bg-pale-green lg:hidden"
          onClick={()=>{activity.current?.focus({preventScroll:true});activity.current?.scrollIntoView({block:"start"});}}>
          <History size={15}/>Aktivitas
        </button>
        {!w.trash && <Menu task={t} workspace={w}/>}
        <button className="rounded-control p-2 hover:bg-background" disabled={w.busy} aria-label="Tutup" onClick={dismiss}><X size={20}/></button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-rows-1 lg:overflow-hidden">
      <section aria-label="Informasi tugas" className="min-w-0 space-y-4 p-4 text-sm sm:p-panel lg:overflow-y-auto lg:overscroll-contain">
        {children}
        <p className="text-xs text-muted">Pembuat · {t.created_by===w.user.id?"Anda":t.created_by===w.target.created_by?w.target.creator?.name ?? "Tidak tersedia":"Pengguna #"+t.created_by}</p>
        <form key={JSON.stringify([t.title,t.description,t.start_date])} className="space-y-3" onSubmit={e=>{
          e.preventDefault();
          const data=new FormData(e.currentTarget);
          w.run({action:"edit",id:t.id,fields:{title:String(data.get("title")).trim(),description:String(data.get("description"))||null,start_date:String(data.get("start_date"))||null}});
        }}>
          <label className="block font-medium">Judul<input className={field+" mt-1 font-semibold"} required maxLength={255} name="title" readOnly={!editable} defaultValue={t.title}/></label>
          <label className="block">Deskripsi<textarea className="field mt-1 block min-h-28 w-full p-3" maxLength={10000}
            name="description" readOnly={!editable} defaultValue={t.description??""}/></label>
          <label className="block">Mulai<input className={field+" mt-1"} type="date" name="start_date" readOnly={!editable} defaultValue={t.start_date??""}/></label>
          {editable && <Button type="submit" disabled={w.busy}>Simpan informasi</Button>}
        </form>
        <div className="flex flex-wrap items-center gap-2 border-y border-border py-3">
          <InlineFields task={t} workspace={w}/>
        </div>
        <p className="break-words">Penugasan · {t.assignees.map(m=>m.name).join(", ")||"Belum ditugaskan"}</p>
        {w.trash && <p>Dihapus pengguna #{t.deleted_by} · {t.deleted_at && new Date(t.deleted_at).toLocaleString("id-ID",{timeZone:"Asia/Jakarta"})} WIB</p>}
        {!t.parent_id && <>
          <h3 className="font-semibold">Subtugas <Progress task={t}/></h3>
          {!subs.length && <p className="text-xs text-muted">Belum ada subtugas.</p>}
          {subs.map(s=><div key={s.id} className="flex items-center gap-2">
            <input type="checkbox" aria-label={"Selesai "+s.title} checked={s.status==="completed"}
              disabled={w.trash||w.busy||!taskAccess(w.target,s,w.user).move}
              onChange={e=>{const status:Status=e.target.checked?"completed":"in_progress";w.run({action:"move",id:s.id,fields:{status}});}}/>
            <button className="min-w-0 break-words text-left hover:text-primary-dark" onClick={()=>w.open(s,"detail")}>{s.code} · {s.title}</button>
          </div>)}
          {!w.trash && access.write && <QuickAdd parent={t.id} workspace={w}/>}
        </>}
        {w.trash && access.remove && <Button disabled={w.busy} onClick={()=>w.open(t,"restore")}>Pulihkan</Button>}
      </section>
      <aside ref={activity} tabIndex={-1} aria-label="Aktivitas tugas" className="min-w-0 border-t border-border bg-background p-3 sm:p-4 lg:overflow-y-auto lg:overscroll-contain lg:border-t-0 lg:border-l">
        <ActivityTimeline context={{kind:"target",target:w.target,task:t,trash:w.trash}}/>
      </aside>
      </div>
    </div>}
  </DialogFrame>;
}

const titles={labels:"Label Target",assign:"Anggota tugas",delete:"Pindahkan ke Sampah",restore:"Pulihkan tugas",duplicate:"Duplikat tugas",hierarchy:"Ubah hierarki"};
type DialogProps=Props & {panel:Exclude<Panel,"detail">;labels:ReturnType<typeof useTasks>["labels"]};

export function TaskDialog({workspace:w,task:t,panel,labels,close,children}:DialogProps){
  const [ids,setIds]=useState(()=>(panel==="assign"?t.assignees:t.labels).map(v=>v.id));
  const roots=w.tree.get(0)?.filter(r=>r.id!==t.id)??[];
  const subs=w.tree.get(t.id)??[];
  const picking=panel==="assign"||panel==="labels";
  const canSelect=panel==="assign"||taskAccess(w.target,t,w.user).edit;
  const [labelId,selectLabel]=useState(0);
  const [confirming,confirmDelete]=useState(false);
  const manageable=labels.data?.labels.filter(l=>canManageLabel(w.target,l,w.user))??[];
  const selected=manageable.find(l=>l.id===labelId);
  const actions=(label:string,disabled=false)=><div className="flex justify-end gap-2">
    <Button variant="secondary" disabled={w.busy} onClick={close}>Batal</Button>
    <Button type="submit" disabled={w.busy||disabled}>{label}</Button>
  </div>;
  return <Modal icon={ListChecks} title={titles[panel]} description={t.code+" · "+t.title} close={close} busy={w.busy}>
    {children}
    {picking?<form className="space-y-3 text-sm" onSubmit={e=>{
      e.preventDefault();
      if(!canSelect) return;
      w.run(panel==="assign"?{action:"assign",id:t.id,fields:{assignee_ids:ids}}:{action:"edit",id:t.id,fields:{label_ids:ids}});
    }}>
      {panel==="labels" && !labels.data && (labels.isError?<Button onClick={()=>labels.refetch()}>Muat ulang label</Button>:<Skeleton className="h-16"/>)}
      <div className="max-h-[40dvh] overflow-y-auto">
        {(panel==="assign"?w.target.members:labels.data?.labels??[]).map(item=><label key={item.id} className="flex cursor-pointer items-center gap-2 rounded-control p-2 hover:bg-background">
          <input type="checkbox" disabled={!canSelect||w.busy} checked={ids.includes(item.id)} onChange={e=>setIds(e.target.checked?[...ids,item.id]:ids.filter(id=>id!==item.id))}/>
          {"color" in item && <span className="size-3 rounded-full" style={{backgroundColor:item.color}}/>}{item.name}
        </label>)}
        {panel==="assign"&&!w.target.members.length && "Belum ada anggota Target."}
      </div>
      {canSelect && actions("Simpan",panel==="labels"&&!labels.data)}
    </form>:<form className="space-y-4 text-sm" onSubmit={e=>{
      e.preventDefault();
      if(panel==="hierarchy") w.run({action:panel,id:t.id,fields:{parent_id:t.parent_id?null:Number(new FormData(e.currentTarget).get("parent"))}});
      else w.run({action:panel,id:t.id});
    }}>
      {panel==="hierarchy" && (t.parent_id?<p>Jadikan tugas utama?</p>:<label>Tugas utama
        <select required name="parent" className={field}><option value="">Pilih tugas utama</option>
          {roots.map(r=><option value={r.id} key={r.id}>{r.code} · {r.title}</option>)}
        </select></label>)}
      {panel==="delete" && <p>Tugas dan {subs.length} subtugas aktif akan dipindahkan ke Sampah.</p>}
      {panel==="duplicate" && <p>Salin tugas dan {subs.length} subtugas aktif tanpa riwayat dan aktivitas?</p>}
      {panel==="restore" && <p>Hanya subtugas yang dihapus bersamaan yang ikut dipulihkan. Pulihkan induk terlebih dahulu jika masih di Sampah.</p>}
      {subs.length>0 && <div className="max-h-40 overflow-y-auto">
        {panel==="restore" && <p className="text-muted">Subtugas di Sampah, termasuk yang dihapus terpisah</p>}
        {subs.map(s=><p key={s.id}>{s.code} · {s.title}</p>)}
      </div>}
      {actions(titles[panel])}
    </form>}
    {panel==="labels" && <form className="space-y-2 border-t border-border pt-3 text-sm" onSubmit={e=>{
      e.preventDefault();
      const data=new FormData(e.currentTarget);
      const fields={name:String(data.get("name")).trim(),color:String(data.get("color"))};
      if(!confirming) w.run(selected?{action:"editLabel",id:selected.id,fields}:{action:"label",fields});
    }}>
      <label>Kelola label untuk seluruh Target
        <select className={field} disabled={w.busy} value={labelId} onChange={e=>{selectLabel(Number(e.target.value));confirmDelete(false);}}>
          <option value={0}>Buat label baru</option>
          {manageable.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </label>
      {confirming && selected ? <>
        <p role="alert">Hapus label “{selected.name}” dari semua tugas termasuk Sampah? Tugas tetap tersimpan.</p>
        <div className="flex justify-end gap-2">
          <Button disabled={w.busy} variant="secondary" onClick={()=>confirmDelete(false)}>Batal</Button>
          <Button disabled={w.busy} onClick={()=>w.run({action:"deleteLabel",id:selected.id})}>Ya, hapus label</Button>
        </div>
      </> : <fieldset key={selected?.id??0} disabled={w.busy} className="space-y-2">
        <div className="flex items-center gap-2">
          <input required name="name" aria-label="Nama label" defaultValue={selected?.name} maxLength={100} placeholder="Nama label" className={field}/>
          <input type="color" name="color" aria-label="Warna label" defaultValue={selected?.color??"#059669"}/>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {selected && <Button variant="secondary" onClick={()=>confirmDelete(true)}>Hapus label</Button>}
          <Button type="submit">{selected?"Perbarui label":"Buat label"}</Button>
        </div>
      </fieldset>}
    </form>}
  </Modal>;
}
