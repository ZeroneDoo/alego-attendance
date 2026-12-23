import {useRef,useState,type ReactNode} from "react";
import {motion} from "motion/react";
import {usePatterns} from "@/components/ui/motion";
import {History,Info,ListChecks,Trash2} from "lucide-react";
import {Members,TargetProgress} from "./TargetViews";
import {ApiError} from "@/lib/types/api-error";
import {Button} from "@/components/ui/Button";
import {Skeleton} from "@/components/ui/Skeleton";
import type {Target} from "../data/types/target";
import {taskTree,taskAccess,type Command} from "../data/types/task";
import {useTasks} from "./hooks/useTasks";
import {TaskGroups,type Panel,type Workspace} from "./TaskRows";
import {TaskDialog,TaskDrawer} from "./TaskDialogs";
import {ActivityTimeline} from "@/features/activity/presentation/ActivityTimeline";

export function TaskWorkspace({target,children,user}:{target:Target;children:ReactNode;user:Workspace["user"]}){
  const {press}=usePatterns();
  const [view,setView]=useState("Daftar Tugas");
  return <div className="min-w-0 space-y-3">
    {view!=="Ringkasan" && <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
      <span className="min-w-0 wrap-anywhere text-muted">{target.code} · {target.customer?.name ?? "Tanpa pelanggan"}</span>
      <div className="w-40"><TargetProgress row={target} compact/></div>
      <Members members={target.members}/>
      {target.archived_at && <span className="badge bg-amber-50 text-amber-800">Diarsipkan</span>}
    </div>}
    <nav aria-label="Tampilan Target" className="flex gap-2 overflow-x-auto border-b border-border">
      {[{name:"Daftar Tugas",icon:ListChecks},{name:"Aktivitas",icon:History},{name:"Ringkasan",icon:Info},{name:"Sampah",icon:Trash2}].map(({name,icon:Icon})=>
        <motion.button {...press} key={name} aria-pressed={view===name}
          className={"inline-flex shrink-0 cursor-pointer items-center gap-1.5 border-b-2 px-2 py-2 text-sm hover:text-primary-dark "+(view===name?"border-primary-dark font-semibold text-primary-dark":"border-transparent text-muted")}
          onClick={()=>setView(name)}><span className="inline-flex items-center gap-1.5"><Icon size={15}/>{name}</span></motion.button>)}
    </nav>
    {view==="Ringkasan"?children:view==="Aktivitas"?<ActivityTimeline context={{kind:"target",target}}/>:
      <TaskList key={view} user={user} target={target} trash={view==="Sampah"}/>}
  </div>;
}

function TaskList({target,trash,user}:{target:Target;trash:boolean;user:Workspace["user"]}){
  const {list,labels,save}=useTasks(user,target.id,trash);
  const [drawer,setDrawer]=useState<number>();
  const [dialog,setDialog]=useState<{id:number;panel:Exclude<Panel,"detail">;revision:number}>();
  const lock=useRef(false);
  const [message,notify]=useState("");
  const [warning,warn]=useState("");
  if(!list.data) return list.isError?<Button onClick={()=>list.refetch()}>Gagal memuat tugas. Coba lagi</Button>:<Skeleton className="h-64"/>;
  const {rows,revision}=list.data;
  const tree=taskTree(rows);
  const current=rows.find(t=>t.id===drawer);
  const selected=rows.find(t=>t.id===dialog?.id);
  const close=()=>{setDialog(undefined);notify("");};
  async function run(input:Command){
    if(lock.current) return false;
    lock.current=true;
    notify("");warn("");
    try {
      const result=await save.mutateAsync({input,revision:dialog?.revision??revision});
      warn(result.warnings?.join(" ")??"");
      if(dialog) close();
      if(input.action==="delete"||input.action==="restore") setDrawer(undefined);
      return true;
    } catch(error){
      if(error instanceof ApiError && error.status===409) setDialog(undefined);
      notify(error instanceof ApiError ? Object.values(error.errors??{}).flat().join(" ")||error.message : "Gagal menyimpan. Periksa daftar sebelum mencoba lagi.");
      return false;
    } finally {lock.current=false;}
  }
  const workspace:Workspace={target,user,tree,trash,run,busy:save.isPending,
    open(task,panel){
      notify("");
      if(panel==="detail") setDrawer(task.id);
      else setDialog({id:task.id,panel,revision});
    }};
  const notice=<>
    {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
    {warning && <p role="status" className="text-sm text-amber-800">{warning}</p>}
    {list.isError && <Button onClick={()=>list.refetch()}>Data belum diperbarui. Coba lagi</Button>}
  </>;
  return <div className="min-w-0 space-y-3">
    {!current&&!selected && notice}
    {trash?<section className="divide-y divide-border rounded-control border border-border bg-card text-sm">
      {!rows.length && <p className="p-4 text-muted">Sampah kosong.</p>}
      {rows.map(t=><div key={t.id} className="flex flex-wrap items-center gap-2 p-3">
        <button className="min-w-0 flex-1 break-words text-left" onClick={()=>workspace.open(t,"detail")}>
          {t.code} · {t.title}
          <span className="block text-xs text-muted">Dihapus pengguna #{t.deleted_by} · {t.deleted_at && new Date(t.deleted_at).toLocaleString("id-ID",{timeZone:"Asia/Jakarta"})} WIB</span>
        </button>
        {taskAccess(target,t,user).remove && <Button variant="secondary" disabled={workspace.busy} onClick={()=>workspace.open(t,"restore")}>Pulihkan</Button>}
      </div>)}
    </section>:<TaskGroups workspace={workspace}/>}
    {current && <TaskDrawer key={current.id} task={current} workspace={workspace} close={()=>{setDrawer(undefined);notify("");}}>
      {!selected && notice}
    </TaskDrawer>}
    {dialog && selected && <TaskDialog task={selected} workspace={workspace} panel={dialog.panel}
      labels={labels} close={close}>{notice}</TaskDialog>}
  </div>;
}
