import { NativeSelect as Select } from "@/components/ui/native-select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {useId,useRef,useState} from "react";
import {NotebookPen,Paperclip,Send} from "lucide-react";
import {FormDialog} from "@/components/ui/FormDialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {Button} from "@/components/ui/button";
import {ApiError} from "@/lib/types/api-error";
import {taskAccess} from "@/features/target/data/types/task";
import {field} from "@/features/target/presentation/TargetDialog";
import {activityBody,types,wibParts,type Actor,type Context} from "../data/types/activity";
import type {useActivities} from "./hooks/useActivities";
import type {Selection} from "./ActivityTimeline";
import {FilePicker} from "./Attachments";

type Props={waiting?:boolean;destination?:{before_id?:number;after_id?:number};user:Actor;selection:Selection;context:Context;save:ReturnType<typeof useActivities>["save"];close:(deleted?:boolean)=>void};
const area="block min-h-20 w-full rounded-control border border-border p-2";
export function ActivityForm({waiting=false,destination,user,selection,context,save,close}:Props){
  const {row,revision,action}=selection;
  const inline=!destination&&action==="create"&&context.kind==="target"&&!!context.task;
  const [expanded,expand]=useState(!inline);
  const inputId=useId();
  const [baseRevision,pin]=useState<number>();
  function activate(){
    if(!expanded){pin(revision);expand(true);}
  }
  const [files,setFiles]=useState<File[]>([]);
  const [removed,setRemoved]=useState<number[]>([]);
  const [now]=useState(()=>wibParts(new Date()));
  const [complete,setComplete]=useState(!!destination);
  const lock=useRef(false);
  const deleting=action==="delete";
  const canComplete=action==="create" && context.kind==="target" && context.task && !context.trash &&
    context.task.status!=="completed" && taskAccess(context.target,context.task,user).move;
  const error=save.variables?.action===action?save.error:null;
  const invalid=error instanceof ApiError && error.status===422;
  const conflict=error instanceof ApiError && error.status===409;
  const blocked=!!error&&!invalid;
  const busy=save.isPending;
  async function submit(form?:HTMLFormElement){
    if(lock.current||blocked||waiting||(!deleting&&!form)) return;
    lock.current=true;
    try{
      const body=deleting?undefined:activityBody(new FormData(form),files,removed,baseRevision??revision,!!canComplete&&complete);
      if(destination && body){
        if(!canComplete) return;
        if(destination.before_id) body.set("before_id",String(destination.before_id));
        if(destination.after_id) body.set("after_id",String(destination.after_id));
      }
      await save.mutateAsync({action,row,revision,body});
      close(deleting);
    }catch{
      // The mutation owns the error state and refreshes the affected queries.
    }finally{lock.current=false;}
  }
  const fields=<>
      {deleting?<p>Hapus “{row?.title}” dari riwayat? Tugas dapat terbuka kembali jika bukti terakhir dihapus.</p>:<>
        {inline && <textarea aria-label="Deskripsi aktivitas" name="description" required disabled={busy||blocked}
          rows={expanded?3:2} placeholder="Tulis aktivitas…" maxLength={10000}
          className="block w-full rounded-control border border-slate-300 bg-white p-2 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          onFocus={activate}/>}
        <div className={expanded?"space-y-3": "hidden"}>
        <fieldset className="grid min-w-0 gap-3 sm:grid-cols-2" disabled={busy||blocked}>
          <legend className="mb-2 font-semibold">Informasi Aktivitas</legend>
          <label>Jenis aktivitas<Select name="type" className={field} required defaultValue={row?.type??""}>
            <option value="">Pilih jenis</option>{Object.entries(types).map(([key,text])=><option key={key} value={key}>{text}</option>)}
          </Select></label>
          <label>Judul<Input className={field} name="title" required maxLength={255} defaultValue={row?.title}/></label>
          <label>Tanggal<input className={field} name="activity_date" required type="date" defaultValue={row?.activity_date??now.date}/></label>
          <label>Waktu WIB<input className={field} name="activity_time" required type="time" defaultValue={row?row.activity_time?.slice(0,5)??"":now.time}/></label>
        </fieldset>
        <fieldset className="grid gap-3" disabled={busy||blocked}>
          <legend className="mb-2 font-semibold">Detail Aktivitas</legend>
          {!inline && <label>Deskripsi<Textarea required className={area} name="description" maxLength={10000} defaultValue={row?.description??""}/></label>}
          <label>Hasil (opsional)<Textarea className={area} name="outcome" maxLength={10000} defaultValue={row?.outcome??""}/></label>
          <label>Catatan tindak lanjut<Textarea className={area} name="follow_up_notes" maxLength={10000} defaultValue={row?.follow_up_notes??""}/></label>
          <label>Tanggal tindak lanjut<input className={field} name="follow_up_date" type="date" defaultValue={row?.follow_up_date??""}/></label>
        </fieldset>
        <FilePicker inputId={inputId} row={row} files={files} setFiles={setFiles} removed={removed} setRemoved={setRemoved} disabled={busy||blocked}/>
        {canComplete && <label className="flex items-center gap-2"><Checkbox checked={complete}
          disabled={!!destination||busy||blocked} onCheckedChange={checked=>setComplete(checked===true)}/>Simpan dan selesaikan tugas</label>}
        </div>
      </>}
      {error && <p role="alert" className="text-rose-700">{invalid?Object.values(error.errors??{}).flat().join(" ")||error.message:
        conflict?"Versi Target berubah atau diarsipkan. Tutup dan periksa data terbaru.":
        error instanceof ApiError && [401,403,404].includes(error.status)?"Aktivitas tidak tersedia atau akses ditolak.":
        "Hasil belum dapat dipastikan. Tutup dan periksa riwayat sebelum mencoba lagi."}</p>}
  </>;
  const description=row?"Pembuat · "+(row.creator?.name??"Tidak diketahui"):context.kind==="target"?context.task?.title??context.target.title:undefined;
  if(!inline&&!deleting) return <FormDialog size="2xl" icon={NotebookPen}
    title={row?"Edit aktivitas":destination?"Selesaikan tugas dengan aktivitas":"Catat aktivitas"}
    description={description} close={()=>close()} submit={submit} busy={busy} disabled={blocked||waiting}>
    {fields}
  </FormDialog>;
  const form=(
    <form className={inline?"space-y-2 rounded-control border border-border bg-slate-100 p-2 text-sm lg:shrink-0 lg:max-h-[50%] lg:overflow-y-auto lg:overscroll-contain":"space-y-4 text-sm"} onSubmit={e=>{e.preventDefault();if(expanded) void submit(e.currentTarget);else activate();}}>
      {fields}
      <div className="flex justify-end gap-2">
        {inline && <Button variant="secondary" className="mr-auto" aria-label="Lampirkan berkas" disabled={busy||blocked}
          onClick={()=>{activate();document.getElementById(inputId)?.click();}}><Paperclip size={16}/></Button>}
        {expanded && <Button variant="secondary" disabled={busy} onClick={()=>close()}>Batal</Button>}
        <Button type={expanded?"submit":"button"} onClick={()=>{if(!expanded)activate();}} disabled={busy||blocked||waiting}>
          {inline && <Send size={15}/>}{inline&&!busy?(expanded?"Kirim":"Catat aktivitas"):busy?"Memproses…":"Hapus aktivitas"}</Button>
      </div>
    </form>
  );
  if(inline) return form;
  return <ConfirmDialog title="Hapus aktivitas?" description={description ?? "Aktivitas akan dihapus dari riwayat."} action="Hapus aktivitas"
    confirm={()=>submit()} busy={busy} disabled={blocked||waiting} close={()=>close()}>
    {fields}
  </ConfirmDialog>;
}
