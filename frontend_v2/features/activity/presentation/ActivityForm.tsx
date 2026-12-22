import {useRef,useState} from "react";
import {NotebookPen,Trash2} from "lucide-react";
import {Modal} from "@/components/ui/Modal";
import {Button} from "@/components/ui/Button";
import {ApiError} from "@/lib/types/api-error";
import {taskAccess} from "@/features/target/data/types/task";
import {field} from "@/features/target/presentation/TargetDialog";
import {activityBody,types,wibParts,type Actor,type Context} from "../data/types/activity";
import type {useActivities} from "./hooks/useActivities";
import type {Selection} from "./ActivityTimeline";
import {FilePicker} from "./Attachments";

type Props={user:Actor;selection:Selection;context:Context;save:ReturnType<typeof useActivities>["save"];close:(deleted?:boolean)=>void};
const area="block min-h-20 w-full rounded-control border border-border p-2";
export function ActivityForm({user,selection,context,save,close}:Props){
  const {row,revision,action}=selection;
  const [files,setFiles]=useState<File[]>([]);
  const [removed,setRemoved]=useState<number[]>([]);
  const [now]=useState(()=>wibParts(new Date()));
  const [complete,setComplete]=useState(false);
  const lock=useRef(false);
  const deleting=action==="delete";
  const canComplete=action==="create" && context.kind==="target" && context.task && !context.trash &&
    context.task.status!=="completed" && taskAccess(context.target,context.task,user).move;
  const error=save.error;
  const invalid=error instanceof ApiError && error.status===422;
  const conflict=error instanceof ApiError && error.status===409;
  const blocked=!!error&&!invalid;
  const busy=save.isPending;
  async function submit(form:HTMLFormElement){
    if(lock.current||blocked) return;
    lock.current=true;
    try{
      await save.mutateAsync({action,row,revision,body:deleting?undefined:activityBody(new FormData(form),files,removed,revision,!!canComplete&&complete)});
      close(deleting);
    }catch{
      // The mutation owns the error state and refreshes the affected queries.
    }finally{lock.current=false;}
  }
  return <Modal title={deleting?"Hapus aktivitas":row?"Edit aktivitas":"Catat aktivitas"}
    busy={busy} close={()=>close()} icon={deleting?Trash2:NotebookPen} wide={!deleting}
    description={row?"Pembuat · "+(row.creator?.name??"Tidak diketahui"):context.kind==="target"?context.task?.title??context.target.title:undefined}>
    <form className="space-y-4 text-sm" onSubmit={e=>{e.preventDefault();void submit(e.currentTarget);}}>
      {deleting?<p>Hapus “{row?.title}” dari riwayat? Tugas dapat terbuka kembali jika bukti terakhir dihapus.</p>:<>
        <fieldset className="grid min-w-0 gap-3 sm:grid-cols-2" disabled={busy||blocked}>
          <legend className="mb-2 font-semibold">Informasi Aktivitas</legend>
          <label>Jenis aktivitas<select name="type" className={field} required defaultValue={row?.type??""}>
            <option value="">Pilih jenis</option>{Object.entries(types).map(([key,text])=><option key={key} value={key}>{text}</option>)}
          </select></label>
          <label>Judul<input className={field} name="title" required maxLength={255} defaultValue={row?.title}/></label>
          <label>Tanggal<input className={field} name="activity_date" required type="date" defaultValue={row?.activity_date??now.date}/></label>
          <label>Waktu WIB<input className={field} name="activity_time" required type="time" defaultValue={row?row.activity_time?.slice(0,5)??"":now.time}/></label>
        </fieldset>
        <fieldset className="grid gap-3" disabled={busy||blocked}>
          <legend className="mb-2 font-semibold">Detail Aktivitas</legend>
          <label>Deskripsi<textarea required className={area} name="description" maxLength={10000} defaultValue={row?.description??""}/></label>
          <label>Hasil (opsional)<textarea className={area} name="outcome" maxLength={10000} defaultValue={row?.outcome??""}/></label>
          <label>Catatan tindak lanjut<textarea className={area} name="follow_up_notes" maxLength={10000} defaultValue={row?.follow_up_notes??""}/></label>
          <label>Tanggal tindak lanjut<input className={field} name="follow_up_date" type="date" defaultValue={row?.follow_up_date??""}/></label>
        </fieldset>
        <FilePicker row={row} files={files} setFiles={setFiles} removed={removed} setRemoved={setRemoved} disabled={busy||blocked}/>
        {canComplete && <label className="flex items-center gap-2"><input type="checkbox" checked={complete}
          disabled={busy||blocked} onChange={e=>setComplete(e.target.checked)}/>Simpan dan selesaikan tugas</label>}
      </>}
      {error && <p role="alert" className="text-rose-700">{invalid?Object.values(error.errors??{}).flat().join(" ")||error.message:
        conflict?"Versi Target berubah atau diarsipkan. Tutup dan periksa data terbaru.":
        error instanceof ApiError && [401,403,404].includes(error.status)?"Aktivitas tidak tersedia atau akses ditolak.":
        "Hasil belum dapat dipastikan. Tutup dan periksa riwayat sebelum mencoba lagi."}</p>}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" disabled={busy} onClick={()=>close()}>Batal</Button>
        <Button type="submit" disabled={busy||blocked}>{busy?"Memproses…":deleting?"Hapus aktivitas":"Simpan"}</Button>
      </div>
    </form>
  </Modal>;
}
