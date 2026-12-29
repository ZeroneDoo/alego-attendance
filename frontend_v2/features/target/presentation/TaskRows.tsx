import {useDroppable} from "@dnd-kit/core";
import {SortableContext,verticalListSortingStrategy} from "@dnd-kit/sortable";
import {GripVertical} from "lucide-react";
import {useEffect,useId,useRef,useState,type ReactNode} from "react";
import {animate,motion,useReducedMotion} from "motion/react";
import {ChevronDown,ChevronRight,Ellipsis,Flag,Plus,Search,SlidersHorizontal,Tag,Users} from "lucide-react";
import {CalendarClock,CalendarDays,Circle,CircleCheck,CircleDot,ClipboardClock,Tags,X} from "lucide-react";
import {Modal} from "@/components/ui/Modal";
import {Button,primary} from "@/components/ui/button";
import {enter,usePatterns} from "@/components/ui/motion";
import {priorities,type Target} from "../data/types/target";
import type {Actor} from "@/features/activity/data/types/activity";
import {taskDate,taskDeadline,taskGroups,canCreateTask,visibleTasks,type TaskFilters,taskAccess,progressText,taskStatuses,type Task,type Command,type Status} from "../data/types/task";
import {TaskDrag,useBoardDrag,useCardDrag} from "./BoardDrag";
import {boardGrid,TaskBoardCard,TaskBoardColumn} from "./TaskBoard";
import {TaskMetadata} from "./TaskMetadata";
import {Avatar} from "./TargetViews";

export type Panel = "detail"|"labels"|"assign"|"hierarchy"|"delete"|"restore"|"duplicate";
export type Workspace = {
  today:string; target:Target; user:Actor; tree:Map<number,Task[]>;
  dragging:(active:boolean)=>void;reject:(message:string)=>void;
  busy:boolean; trash:boolean; revision:number; dragRevision:number; notice?:ReactNode;
  run:(input:Command,baseRevision?:number)=>Promise<boolean>;
  open:(task:Task,panel:Panel)=>void;
};
export type RowProps={task:Task; workspace:Workspace};

export function QuickAdd({workspace,parent,onAdded}:{workspace:Workspace;parent?:number;onAdded?:()=>void}){
  const {press}=usePatterns();
  const [title,setTitle]=useState("");
  const [active,setActive]=useState(false);
  if(!active&&!onAdded) return <motion.button {...press} disabled={workspace.busy} className="flex items-center gap-2 rounded-control px-3 py-2 text-xs text-muted hover:bg-pale-green hover:text-primary-dark" onClick={()=>setActive(true)}>
    <Plus size={15}/>{parent?"Tambah subtugas":"Tambah tugas"}
  </motion.button>;
  return <form className="flex items-center gap-2 px-3 py-1.5" onSubmit={async e=>{
    e.preventDefault();
    if(title.trim() && await workspace.run({action:"create",fields:{title:title.trim(),parent_id:parent}})) {
      setTitle("");
      setActive(false);
      onAdded?.();
    }
  }}>
    <Plus size={16} className="text-primary-dark"/>
    <input autoFocus className="min-w-0 flex-1 rounded-control p-2 text-sm" aria-label={parent?"Judul subtugas":"Judul tugas"}
      disabled={workspace.busy} maxLength={255} value={title} onChange={e=>setTitle(e.target.value)}
      placeholder={parent?"Tambah subtugas":"Tambah tugas baru"}/>
    <motion.button {...press} disabled={!title.trim()||workspace.busy} className="text-sm font-medium text-primary-dark disabled:text-muted">Tambah</motion.button>
    <button type="button" aria-label="Batal tambah" disabled={workspace.busy} onClick={()=>{setTitle("");setActive(false);onAdded?.();}}><X size={15}/></button>
  </form>;
}

export function Menu({task,workspace:w}:RowProps){
  const id=useId();
  const ref=useRef<HTMLDivElement>(null);
  const reduced=useReducedMotion();
  const {press}=usePatterns();
  const access=taskAccess(w.target,task,w.user);
  if(!access.write) return null;
  function option(panel:Panel,name:string){
    return <button className="block w-full rounded-control p-2 text-left hover:bg-background" onClick={e=>{
      ref.current?.hidePopover();
      document.getElementById(id+"-button")?.focus();
      e.stopPropagation();
      w.open(task,panel);
    }}>{name}</button>;
  }
  return <>
    <motion.button {...press} disabled={w.busy} id={id+"-button"} popoverTarget={id} aria-label={"Aksi "+task.code}
      className="rounded-control p-2 hover:bg-background" onClick={e=>{
        const r=e.currentTarget.getBoundingClientRect();
        const top=Math.max(6,Math.min(innerHeight-240,r.bottom));
        const left=Math.max(6,Math.min(innerWidth-206,r.right-200));
        if(ref.current) Object.assign(ref.current.style,{
          top:top+"px",left:left+"px",maxHeight:Math.max(0,innerHeight-top-6)+"px",transformOrigin:`${r.right-left-r.width/2}px ${r.bottom-top}px`
        });
      }}><Ellipsis size={17}/></motion.button>
    <div id={id} ref={ref} popover="auto" onToggle={e=>{
      if(!reduced && e.currentTarget.matches(":popover-open")) animate(e.currentTarget,{opacity:[0,1],scale:[0.96,1]},enter);
    }} className="fixed inset-auto m-0 max-h-[90dvh] w-[200px] max-w-[calc(100vw-12px)] overflow-y-auto overscroll-contain rounded-control border border-border bg-card p-1 text-sm shadow-lg">
      {access.edit && option("detail","Edit tugas")}
      {option("duplicate","Duplikat")}
      {access.edit && !task.children_total && option("hierarchy",task.parent_id?"Jadikan tugas utama":"Jadikan subtugas")}
      {access.remove && option("delete","Pindahkan ke Sampah")}
    </div>
  </>;
}

const tones={urgent:"text-red-700",high:"text-amber-700",normal:"text-blue-700",low:"text-slate-500"};
function DateField({task:t,workspace:w,start=false}:RowProps & {start?:boolean}){
  const [revision,edit]=useState<number>();
  const key=start?"start_date":"due_date";
  const value=t[key];
  const name=start?"Tanggal mulai":"Tenggat waktu";
  const disabled=w.trash||w.busy||!taskAccess(w.target,t,w.user).edit;
  const formatted=taskDate(value);
  const deadline=start?null:taskDeadline(t,w.today);
  const hint=[name,t.code,formatted,deadline?.label].filter(Boolean).join(" · ");
  return <div title={hint} className="min-w-0 text-xs">
    <button className={"inline-flex items-center gap-1 rounded-control px-1 py-2 enabled:hover:bg-pale-green "+(deadline?.tone??"")}
      title={hint} aria-label={hint} disabled={disabled} onClick={()=>edit(w.revision)}>
      <CalendarDays size={14}/>{formatted}
    </button>
    {!start&&t.deadline_warning && <span className="block text-amber-800">Melewati tenggat Target</span>}
    {revision!==undefined && <Modal title={name} description={t.title} close={()=>edit(undefined)} busy={w.busy}>
      <form className="space-y-3" onSubmit={async e=>{
        e.preventDefault();
        const next=String(new FormData(e.currentTarget).get("date")||"")||null;
        if(next===value || await w.run({action:"edit",id:t.id,fields:{[key]:next}},revision)) edit(undefined);
      }}>
        <input className="field w-full px-3" aria-label={name} name="date" type="date" defaultValue={value??""}/>
        {w.notice}
        {revision!==w.revision && <p role="alert">Data berubah. Buka kembali pemilih tanggal.</p>}
        <div className="flex flex-wrap justify-end gap-2"><Button variant="secondary" disabled={w.busy} onClick={()=>edit(undefined)}>Batal</Button>
        <Button type="submit" disabled={disabled||revision!==w.revision}>Simpan</Button></div>
      </form>
    </Modal>}
  </div>;
}

const columns="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1 px-3 lg:grid-cols-[minmax(0,1fr)_9rem_9rem_7rem_2.5rem]";
const selectClass="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-default";
const trigger="relative inline-flex w-fit items-center gap-1 rounded-control p-1 text-xs focus-within:ring-2 focus-within:ring-emerald-600 hover:bg-pale-green";

export function InlineFields({task:t,workspace:w,board=false,drawer=false,expand}:RowProps & {board?:boolean;drawer?:boolean;expand?:ReactNode}){
  const a=taskAccess(w.target,t,w.user);
  const edit=a.edit&&!w.trash&&!w.busy;
  const StatusIcon={todo:Circle,in_progress:CircleDot,completed:CircleCheck}[t.status];
  const status=<label className={trigger+" "+statusTone[t.status]} title={taskStatuses[t.status]}>
    <StatusIcon size={16}/>{drawer && taskStatuses[t.status]}
    <select className={selectClass} aria-label={"Status "+t.code} disabled={w.trash||!a.move||w.busy} value={t.status}
      onChange={e=>w.run({action:"move",id:t.id,fields:{status:e.target.value as Status}})}>
      {Object.entries(taskStatuses).map(([k,v])=><option key={k} value={k}>{v}</option>)}
    </select>
  </label>;
  const priority=<label className={trigger+" "+tones[t.priority]} title={priorities[t.priority]}>
    <Flag size={15}/><span className={drawer?"":"hidden sm:inline"}>{priorities[t.priority]}</span>
    <select aria-label={"Prioritas "+t.code} className={selectClass} disabled={!edit} value={t.priority}
      onChange={e=>w.run({action:"edit",id:t.id,fields:{priority:e.target.value as Task["priority"]}})}>
      {Object.entries(priorities).map(([k,v])=><option key={k} value={k}>{v}</option>)}
    </select>
  </label>;
  const names=t.assignees.map(m=>m.name).join(", ")||"Belum ditugaskan";
  const people=<button className="flex min-w-0 items-center gap-2 rounded-control hover:bg-background" disabled={w.trash||!a.write||w.busy}
    title={names} onClick={()=>w.open(t,"assign")} aria-label={"Penugasan "+t.code+": "+names}>
    <span className="flex shrink-0 -space-x-3">
      {!t.assignees.length && <Users className="m-2 text-muted" size={15}/>}
      {t.assignees.slice(0,3).map(m=><Avatar key={m.id} member={w.target.members.find(x=>x.id===m.id)??{...m,division:null,avatar:null,creator:false}}/>)}
    </span>
    {t.assignees.length>3 && <span className="text-xs">+{t.assignees.length-3}</span>}
    {drawer && <span className="min-w-0 text-left text-xs wrap-anywhere">{names}</span>}
  </button>;
  const labels=<button disabled={!a.write||w.busy||w.trash} onClick={()=>w.open(t,"labels")} aria-label={"Label "+t.code}
    className="flex max-w-full flex-wrap items-center gap-1 rounded-control p-1 text-xs hover:bg-background">
    {!t.labels.length && (drawer?"Belum ada label":<Tag size={14} className="text-muted"/>)}
    {t.labels.map(l=><span key={l.id} className="max-w-full rounded px-1.5 py-0.5 text-left wrap-anywhere" style={{backgroundColor:l.color+"22",borderLeft:"3px solid "+l.color}}>{l.name}</span>)}
  </button>;
  const due=<DateField task={t} workspace={w}/>;
  if(board) return <TaskBoardCard task={t} open={()=>w.open(t,"detail")} header={<>
    <span className="relative z-10">{status}</span>
    <span className="mr-auto">{t.code}</span>
    <div className="relative z-10"><Menu task={t} workspace={w}/></div>
  </>}>
    {!!t.labels.length && <div className="relative z-10 w-fit max-w-full">{labels}</div>}
    <div className="flex flex-col items-start gap-1.5 empty:hidden">
      {t.missing_activity && <Progress task={t} evidenceOnly/>}
      <TaskMetadata task={t}/>
      {!!t.children_total && t.progress_percent!=null && <progress aria-label="Progres subtugas" max={100}
        value={t.progress_percent} className="block h-1.5 w-full accent-emerald-600"/>}
    </div>
    <div className="mt-2 flex flex-wrap items-center gap-1">
      <span className="relative z-10">{priority}</span>
      {t.due_date && <div className="relative z-10">{due}
      </div>}
      <div className="relative z-10 ml-auto">{people}</div>
    </div>
  </TaskBoardCard>;
  if(drawer) return <dl className="space-y-1">
    {([
      [CircleDot,"Status",status],[Users,"Penanggung jawab",people],[Flag,"Prioritas",priority],
      [CalendarDays,"Tanggal mulai",<DateField key="start" task={t} workspace={w} start/>],
      [CalendarClock,"Tenggat waktu",due],[Tags,"Label",labels],
    ] as const).map(([Icon,name,control])=><div key={name} className="grid grid-cols-[40%_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[10rem_minmax(0,1fr)]">
      <dt className="flex items-center gap-2 text-xs text-muted"><Icon size={15} className="shrink-0"/>{name}</dt>
      <dd className="min-w-0">{control}</dd>
    </div>)}
  </dl>;
  return <div data-task-id={t.id} className={columns+" border-t border-border py-1 text-sm hover:bg-slate-50"}>
    <div className={"col-span-2 flex min-w-0 items-center gap-1 lg:col-span-1 "+(t.parent_id?"pl-6":"")}>
      {expand}{status}
      <div className="flex min-w-0 flex-wrap items-center gap-x-1">
        <button onClick={()=>w.open(t,"detail")} className="min-w-0 text-left font-medium wrap-anywhere hover:text-primary-dark">
          <span className="mr-2 text-xs text-muted">{t.code}</span>{t.title}
        </button>
        {labels}{t.missing_activity&&<Progress task={t} evidenceOnly/>}<TaskMetadata task={t}/>
      </div>
    </div>
    {people}{due}{priority}
    <div className="col-start-3 row-start-1 justify-self-end lg:col-start-5"><Menu task={t} workspace={w}/></div>
  </div>;
}

export function Progress({task,evidenceOnly=false}:{task:Task;evidenceOnly?:boolean}){
  return <span className="inline-flex flex-wrap gap-1 text-xs text-muted">{!evidenceOnly&&progressText(task)}
    {task.missing_activity && <span className="badge inline-flex items-center gap-1 bg-amber-50 text-amber-800"><ClipboardClock size={13}/>{task.children_total && task.children_total===task.children_completed?"Menunggu Aktivitas":"Perlu Aktivitas"}</span>}
  </span>;
}

export const initial:TaskFilters={search:"",priority:"",assignee:"",sort:""};
const statusTone={todo:"bg-slate-100 text-slate-700",in_progress:"bg-blue-50 text-blue-800",completed:"bg-pale-green text-primary-dark"};

type Expansion={expanded:Record<number,boolean>;toggle:(id:number,open:boolean)=>void};

function TaskRow({task:t,workspace:w,subtasks,filtered,expansion}:RowProps & {subtasks?:Task[];filtered?:boolean;expansion:Expansion}){
  const [collapsed,collapse]=useState(false);
  const searching=filtered && !!subtasks?.length;
  const show=searching ? !collapsed : !!expansion.expanded[t.id];
  const {setNodeRef,setActivatorNodeRef,attributes,listeners,isDragging,eligible}=useCardDrag(t);
  const {beforeId,afterId,issue}=useBoardDrag();
  const grip=<span className="w-7 shrink-0">
    {eligible&&<button type="button" id={"task-card-"+t.id} ref={setActivatorNodeRef} {...attributes} {...listeners}
      aria-label={"Pindahkan "+t.code+" "+t.title} aria-roledescription="Pegangan tugas"
      className="flex size-7 cursor-grab items-center justify-center rounded-control text-muted transition-opacity duration-200 hover:bg-background focus-visible:ring-2 focus-visible:ring-emerald-600 active:cursor-grabbing [@media(hover:hover)_and_(pointer:fine)]:opacity-0 group-hover/line:opacity-100 group-focus-within/line:opacity-100 focus-visible:opacity-100 motion-reduce:transition-none">
      <GripVertical size={16}/>
    </button>}
  </span>;
  return <div ref={setNodeRef} className={"relative transition-opacity duration-200 ease-out motion-reduce:transition-none "+(isDragging?"opacity-30":"")}>
    {!issue&&(beforeId===t.id||afterId===t.id)&&<div className={"pointer-events-none absolute inset-x-1 z-10 h-0.5 bg-emerald-500 "+(beforeId===t.id?"top-0":"bottom-0")}/>}
    <div data-drag-row className="group/line">
      <InlineFields task={t} workspace={w} expand={<>{grip}{!t.parent_id && <button className="p-1 text-muted hover:text-primary-dark" aria-label={"Subtugas "+t.code} aria-expanded={show} onClick={()=>searching ? collapse(!collapsed) : expansion.toggle(t.id,!show)}>
        {show?<ChevronDown size={15}/>:<ChevronRight size={15}/>}</button>}</>}/>
    </div>
    {show && <div className="bg-slate-50/40">
      <SortableContext items={subtasks?.map(s=>s.id)??[]} strategy={verticalListSortingStrategy}>
        {subtasks?.map(child=><TaskRow key={child.id} task={child} workspace={w} expansion={expansion}/>)}
      </SortableContext>
      {canCreateTask(w.target,w.user) && <QuickAdd workspace={w} parent={t.id}/>}
    </div>}
  </div>;
}

function Group({status,count,children,tasks}:{status:Status;count:number;children:ReactNode;tasks:Task[]}){
  const [expanded,set]=useState(true);
  const {collapse}=usePatterns();
  const {setNodeRef}=useDroppable({id:status});
  const {active,slot,issue,restoreOnCancel}=useBoardDrag();
  const hovering=!!active&&!active.parent_id&&slot?.status===status;
  useEffect(()=>{
    if(!hovering||expanded) return;
    const timer=setTimeout(()=>{
      restoreOnCancel(status,()=>set(false));
      set(true);
    },400);
    return ()=>clearTimeout(timer);
  },[hovering,expanded,status,restoreOnCancel]);
  return <section ref={setNodeRef} className={"rounded-control border bg-card transition-colors duration-200 motion-reduce:transition-none "+
    (hovering?(issue?"border-rose-500 bg-rose-50":"border-emerald-500 ring-1 ring-emerald-300"):"border-border")}>
    <button className="flex w-full cursor-pointer items-center gap-2 p-2.5 text-sm font-semibold" aria-expanded={expanded} onClick={()=>set(!expanded)}>
      {expanded?<ChevronDown size={16}/>:<ChevronRight size={16}/>}
      <span className={"badge "+statusTone[status]}>{taskStatuses[status]}</span>
      <span className="text-xs text-muted">{count}</span>
    </button>
    {expanded && <motion.div {...collapse}>
      {!!count && <div className={columns+" max-lg:hidden border-t border-border py-2 text-xs text-muted"}>
        <span>Nama tugas</span><span>Penanggung jawab</span><span>Tenggat waktu</span><span>Prioritas</span><span>Aksi</span>
      </div>}
      {!count && <p className="mx-3 my-2 rounded-control border border-dashed border-border p-3 text-center text-xs text-muted">Tidak ada tugas dalam grup ini.</p>}
      <SortableContext items={tasks.map(t=>t.id)} strategy={verticalListSortingStrategy}>
        {hovering&&!issue&&!count&&<div className="mx-2 h-0.5 bg-emerald-500"/>}
        {children}
      </SortableContext>
    </motion.div>}
  </section>;
}

export type FilterProps={filters:TaskFilters;setFilters:(next:TaskFilters)=>void};
export function TaskGroups({board,workspace:w,filters,setFilters}:FilterProps & {board:boolean;workspace:Workspace}){
  const {stagger,item,press,collapse}=usePatterns();
  const [panel,setPanel]=useState(false);
  const count=[filters.priority,filters.assignee,filters.sort].filter(Boolean).length;
  const [adding,setAdding]=useState(false);
  const visible=visibleTasks(w.tree,filters);
  const filtered=!!(filters.search.trim()||filters.assignee||filters.priority);
  const writable=canCreateTask(w.target,w.user);
  const manual=!filtered&&!filters.sort;
  const [expanded,remember]=useState<Record<number,boolean>>({});
  const expansion:Expansion={expanded,toggle:(id,open)=>remember(old=>({...old,[id]:open}))};
  const content=<motion.div {...stagger} key={board?"board":"list"} className={board?boardGrid:"space-y-3"}>
    {taskGroups(visible.roots).map(({status,tasks},index)=>{
      const Column=board?TaskBoardColumn:Group;
      return <motion.div className="min-w-0" variants={item} custom={index} key={status}>
        <Column status={status} count={tasks.length} tasks={tasks}>
          {tasks.map(t=>board?<InlineFields board key={t.id} task={t} workspace={w}/>:<TaskRow expansion={expansion} key={t.id} task={t} workspace={w} subtasks={visible.children.get(t.id)} filtered={filtered}/>)}
          {status==="todo" && writable && !adding && <QuickAdd workspace={w}/>}
        </Column>
      </motion.div>;
    })}
  </motion.div>;
  const field="field min-w-0 max-w-full px-2 text-sm";
  return <>
    <div className="flex flex-wrap items-center gap-2">
      <label className="relative min-w-0 flex-[1_1_14rem] max-sm:basis-full">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"/>
        <input type="search" className="field w-full pl-9 pr-2" aria-label="Cari tugas dan subtugas" placeholder="Cari tugas atau subtugas"
          value={filters.search} onChange={e=>setFilters({...filters,search:e.target.value})}/>
      </label>
      <motion.button {...press} aria-expanded={panel} className="field inline-flex items-center gap-2 px-3 text-sm" onClick={()=>setPanel(!panel)}>
        <SlidersHorizontal size={15}/>Filter {count>0 && <span className="badge bg-pale-green text-primary-dark">{count}</span>}
      </motion.button>
      {writable && <motion.button {...press} className={primary} disabled={w.busy} aria-expanded={adding} onClick={()=>setAdding(!adding)}>
        <Plus size={16}/>{adding?"Batal":"Tambah Tugas"}
      </motion.button>}
    </div>
    {panel && <motion.div {...collapse} className="grid gap-3 rounded-control border border-border bg-card p-3 sm:grid-cols-3">
      <select aria-label="Prioritas tugas" className={field} value={filters.priority} onChange={e=>setFilters({...filters,priority:e.target.value})}>
        <option value="">Semua prioritas</option>
        {Object.entries(priorities).map(([key,label])=><option key={key} value={key}>{label}</option>)}
      </select>
      <select aria-label="Penugasan" className={field} value={filters.assignee} onChange={e=>setFilters({...filters,assignee:e.target.value})}>
        <option value="">Semua penugasan</option><option value="none">Belum ditugaskan</option>
        {w.target.members.map(member=><option key={member.id} value={member.id}>{member.name}</option>)}
      </select>
      <select aria-label="Urutan tugas" className={field} value={filters.sort} onChange={e=>setFilters({...filters,sort:e.target.value})}>
        <option value="">Urutan asli</option><option value="deadline">Tenggat terdekat</option><option value="title">Judul A–Z</option>
      </select>
      {(filtered||filters.sort) && <button className="p-2 text-sm text-primary-dark" onClick={()=>setFilters(initial)}>Reset</button>}
    </motion.div>}
    {writable && adding && <div className="panel"><QuickAdd workspace={w} onAdded={()=>setAdding(false)}/></div>}
    {!manual&&<p className="text-xs text-muted">Filter atau pengurutan aktif. Tugas hanya dapat dipindahkan antarstatus, tanpa mengatur posisi.</p>}
    <TaskDrag board={board} workspace={w} manual={manual}>{content}</TaskDrag>
  </>;
}
