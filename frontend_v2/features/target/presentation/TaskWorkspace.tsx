import {preferredView,taskViewKey} from "../data/types/task";
import {TaskBoardSkeleton} from "./TaskBoard";
import {wibParts} from "@/features/activity/data/types/activity";
import {useEffect,useSyncExternalStore,useRef,useState,type ReactNode} from "react";
import {motion,useReducedMotion} from "motion/react";
import {enter,usePatterns} from "@/components/ui/motion";
import {Building2,History,Info,List,Columns3,Trash2} from "lucide-react";
import {Deadline,Members,TargetProgress} from "./TargetViews";
import {ApiError} from "@/lib/types/api-error";
import {Button} from "@/components/ui/button";
import {Skeleton} from "@/components/ui/Skeleton";
import type {Target} from "../data/types/target";
import {ActivityForm} from "@/features/activity/presentation/ActivityForm";
import {useActivitySave} from "@/features/activity/presentation/hooks/useActivities";
import {taskTree,taskAccess,transitionIssue,needsActivity,type Placement,type Task,type Command} from "../data/types/task";
import {useMovements,useTasks} from "./hooks/useTasks";
import {TaskGroups,initial,type FilterProps,type Panel,type Workspace} from "./TaskRows";
import {TaskDialog,TaskDrawer} from "./TaskDialogs";
import {ActivityTimeline} from "@/features/activity/presentation/ActivityTimeline";

const subscribe=()=>()=>{};
export function TaskWorkspace({target,children,user}:{target:Target;children:ReactNode;user:Workspace["user"]}){
  const {press}=usePatterns();
  const reduced=useReducedMotion();
  const [filters,setFilters]=useState(initial);
  const movement=useMovements(user,target.id);
  const key=taskViewKey(user.id,target.id);
  const saved=useSyncExternalStore(subscribe,()=>preferredView(key),()=>"Board");
  const [selected,setView]=useState<string>();
  const view=selected??saved;
  function select(name:string){
    setView(name);
    if(name==="Board"||name==="List"){
      try { localStorage.setItem(key,name); } catch { /* Preferensi tetap berlaku selama halaman terbuka. */ }
    }
  }
  return <div className="min-w-0 space-y-3">
    {view!=="Ringkasan" && <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
      <span className="flex min-w-0 items-center gap-1.5 wrap-anywhere text-muted"><Building2 className="shrink-0" size={15}/>{target.customer?.name ?? "Tanpa pelanggan"}</span>
      <Deadline row={target}/>
      <div className="w-40 max-w-full"><TargetProgress row={target} compact/></div>
      <Members members={target.members}/>
      {target.archived_at && <span className="badge bg-amber-50 text-amber-800">Diarsipkan</span>}
    </div>}
    <nav aria-label="Tampilan Target" className="flex gap-2 overflow-x-auto border-b border-border">
      {[{id:"list",name:"List",icon:List},{id:"board",name:"Board",icon:Columns3},{id:"activity",name:"Aktivitas Target",icon:History},{id:"overview",name:"Ringkasan",icon:Info},{id:"trash",name:"Sampah",icon:Trash2}].map(({id,name,icon:Icon})=>
        <motion.button {...press} key={id} aria-pressed={view===name}
          className={"relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 px-2 py-2 text-sm focus-visible:ring-2 focus-visible:ring-inset hover:text-primary-dark "+(view===name?"font-semibold text-primary-dark":"text-muted")}
          onClick={()=>select(name)}><span className="inline-flex items-center gap-1.5"><Icon size={15}/>{name}
          {view===name && <motion.span layoutId={"task-tab-"+target.id} transition={reduced?{duration:0}:enter} className="absolute inset-x-0 bottom-0 h-0.5 bg-primary-dark"/>}</span>
        </motion.button>)}
    </nav>
    {view==="Ringkasan"?children:view==="Aktivitas Target"?<ActivityTimeline context={{kind:"target",target}}/>:
      <TaskList movement={movement} filters={filters} setFilters={setFilters} key={view==="Sampah"?"trash":"tasks"} board={view==="Board"} user={user} target={target} trash={view==="Sampah"}/>}
  </div>;
}

function useWorkspaceDay(){
  const [today,setToday]=useState(()=>wibParts(new Date()).date);
  useEffect(()=>{
    let timer:number;
    function sync(){
      window.clearTimeout(timer);
      const date=wibParts(new Date()).date;
      setToday(date);
      timer=window.setTimeout(sync,Math.max(1,Date.parse(date+"T00:00:00+07:00")+86400000-Date.now()));
    }
    sync();
    window.addEventListener("focus",sync);
    document.addEventListener("visibilitychange",sync);
    return ()=>{
      window.clearTimeout(timer);
      window.removeEventListener("focus",sync);
      document.removeEventListener("visibilitychange",sync);
    };
  },[]);
  return today;
}

function TaskList({movement,board,target,trash,user,filters,setFilters}:FilterProps & {movement:ReturnType<typeof useMovements>;board:boolean;target:Target;trash:boolean;user:Workspace["user"]}){
  const today=useWorkspaceDay();
  const [dragging,setDragging]=useState(false);
  const [completion,compose]=useState<{task:Task;destination:Placement;guard:number;revision:number}>();
  const {moves,error,dismiss}=movement;
  const optimistic=trash?undefined:movement.optimistic;
  const {list,labels,save}=useTasks(user,target.id,trash,dragging||!!completion||!!optimistic);
  const context={kind:"target" as const,target,task:completion?.task};
  const activity=useActivitySave(user,context);
  const [drawer,setDrawer]=useState<number>();
  const [dialog,setDialog]=useState<{id:number;panel:Exclude<Panel,"detail">;revision:number}>();
  const lock=useRef(false);
  const [message,notify]=useState("");
  const [warning,warn]=useState("");
  if(!list.data) return list.isError?<Button onClick={()=>list.refetch()}>Gagal memuat tugas. Coba lagi</Button>:board?<TaskBoardSkeleton/>:<Skeleton className="h-64"/>;
  const {rows,revision}=optimistic??list.data;
  const tree=taskTree(rows);
  const current=rows.find(t=>t.id===drawer);
  const selected=rows.find(t=>t.id===dialog?.id);
  const close=()=>{setDialog(undefined);notify("");};
  async function run(input:Command,baseRevision?:number){
    if(lock.current||completion) return false;
    if(input.action==="move"){
      const task=rows.find(t=>t.id===input.id);
      if(!task||!taskAccess(target,task,user).move){notify("Tugas tidak dapat dipindahkan.");return false;}
      const issue=transitionIssue(task,input.fields.status,tree.get(task.id)??[]);
      if(issue){notify(issue);return false;}
      if(task.parent_id===null&&needsActivity(task,input.fields.status)){
        notify("");activity.reset();compose({task,destination:input.fields,guard:moves.guard(revision),revision:baseRevision??revision});return false;
      }
      notify("");warn("");
      const accepted=moves.enqueue(input,baseRevision??revision);
      if(!accepted) notify("Tugas berubah. Periksa kembali tujuan pemindahan.");
      return accepted;
    }
    if(moves.snapshot()){notify("Urutan sedang disimpan. Coba lagi setelah sinkronisasi.");return false;}
    lock.current=true;
    notify("");warn("");
    try {
      const result=await save.mutateAsync({input,revision:baseRevision??dialog?.revision??revision});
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
  const notice=<>
    {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
    {warning && <p role="status" className="text-sm text-amber-800">{warning}</p>}
    {list.isError && <Button onClick={()=>list.refetch()}>Data belum diperbarui. Coba lagi</Button>}
  </>;
  const workspace:Workspace={today,dragRevision:moves.guard(revision),dragging:setDragging,reject:notify,target,user,revision,tree,trash,notice,run,busy:save.isPending,
    open(task,panel){
      notify("");
      if(panel==="detail") setDrawer(task.id);
      else setDialog({id:task.id,panel,revision});
    }};
  return <div className="min-w-0 space-y-3">
    {!current&&!selected && notice}
    {error&&<div role="alert" className="fixed right-4 bottom-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-control border border-rose-200 bg-card p-3 text-sm text-rose-800 shadow-lg">
      {error}<button className="font-semibold" onClick={dismiss}>Tutup</button>
    </div>}
    {completion && <ActivityForm waiting={!!optimistic} user={user} selection={{action:"create",revision:completion.guard===moves.guard(revision)?revision:completion.revision}}
      context={context} destination={completion.destination} save={activity} close={()=>{
        compose(undefined);
        requestAnimationFrame(()=>document.getElementById("task-card-"+completion.task.id)?.focus({preventScroll:true}));
      }}/>}

    {trash?<section className="divide-y divide-border rounded-control border border-border bg-card text-sm">
      {!rows.length && <p className="p-4 text-muted">Sampah kosong.</p>}
      {rows.map(t=><div key={t.id} className="flex flex-wrap items-center gap-2 p-3">
        <button className="min-w-0 flex-1 break-words text-left" onClick={()=>workspace.open(t,"detail")}>
          {t.code} · {t.title}
          <span className="block text-xs text-muted">Dihapus pengguna #{t.deleted_by} · {t.deleted_at && new Date(t.deleted_at).toLocaleString("id-ID",{timeZone:"Asia/Jakarta"})} WIB</span>
        </button>
        {taskAccess(target,t,user).remove && <Button variant="secondary" disabled={workspace.busy} onClick={()=>workspace.open(t,"restore")}>Pulihkan</Button>}
      </div>)}
    </section>:<TaskGroups board={board} workspace={workspace} filters={filters} setFilters={setFilters}/>}
    {current && <TaskDrawer key={current.id} task={current} workspace={workspace} close={()=>{setDrawer(undefined);notify("");}}>
      {!selected && notice}
    </TaskDrawer>}
    {dialog && selected && <TaskDialog task={selected} workspace={workspace} panel={dialog.panel}
      labels={labels} close={close}>{notice}</TaskDialog>}
  </div>;
}
