import {useId,useRef,useState,type ReactNode} from "react";
import {motion} from "motion/react";
import {ChevronDown,ChevronRight,Ellipsis,Flag,Plus,Search,Tag,Users} from "lucide-react";
import {primary} from "@/components/ui/Button";
import {usePatterns} from "@/components/ui/motion";
import {priorities,type Target} from "../data/types/target";
import type {Actor} from "@/features/activity/data/types/activity";
import {canCreateTask,visibleTasks,type TaskFilters,taskAccess,progressText,taskStatuses,type Task,type Command,type Status} from "../data/types/task";
import {Avatar} from "./TargetViews";

export type Panel = "detail"|"labels"|"assign"|"hierarchy"|"delete"|"restore"|"duplicate";
export type Workspace = {
  target:Target; user:Actor; tree:Map<number,Task[]>;
  busy:boolean; trash:boolean;
  run:(input:Command)=>Promise<boolean>;
  open:(task:Task,panel:Panel)=>void;
};
export type RowProps={task:Task; workspace:Workspace};

export function QuickAdd({workspace,parent,onAdded}:{workspace:Workspace;parent?:number;onAdded?:()=>void}){
  const {press}=usePatterns();
  const [title,setTitle]=useState("");
  return <form className="flex items-center gap-2 px-3 py-1.5" onSubmit={async e=>{
    e.preventDefault();
    if(title.trim() && await workspace.run({action:"create",fields:{title:title.trim(),parent_id:parent}})) {
      setTitle("");
      onAdded?.();
    }
  }}>
    <Plus size={16} className="text-primary-dark"/>
    <input autoFocus={!!onAdded} className="min-w-0 flex-1 rounded-control p-2 text-sm" aria-label={parent?"Judul subtugas":"Judul tugas"}
      disabled={workspace.busy} maxLength={255} value={title} onChange={e=>setTitle(e.target.value)}
      placeholder={parent?"Tambah subtugas":"Tambah tugas baru"}/>
    <motion.button {...press} disabled={!title.trim()||workspace.busy} className="text-sm font-medium text-primary-dark disabled:text-muted">Tambah</motion.button>
  </form>;
}

export function Menu({task,workspace:w}:RowProps){
  const id=useId();
  const ref=useRef<HTMLDivElement>(null);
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
        if(ref.current) Object.assign(ref.current.style,{
          top:Math.max(6,Math.min(innerHeight-180,r.bottom))+"px",left:Math.max(6,r.right-200)+"px"
        });
      }}><Ellipsis size={17}/></motion.button>
    <div id={id} ref={ref} popover="auto" className="fixed inset-auto m-0 max-h-[90dvh] w-[200px] rounded-control border border-border bg-card p-1 text-sm shadow-lg">
      {access.edit && option("detail","Edit tugas")}
      {option("duplicate","Duplikat")}
      {access.edit && !task.children_total && option("hierarchy",task.parent_id?"Jadikan tugas utama":"Jadikan subtugas")}
      {access.remove && option("delete","Pindahkan ke Sampah")}
    </div>
  </>;
}

const tones={urgent:"text-red-700",high:"text-amber-700",normal:"text-blue-700",low:"text-slate-500"};
export function InlineFields({task:t,workspace:w}:RowProps){
  const a=taskAccess(w.target,t,w.user);
  const edit=a.edit&&!w.trash&&!w.busy;
  const control="min-w-0 rounded-control bg-transparent px-1 py-1.5 text-xs enabled:hover:bg-background disabled:opacity-100";
  return <>
    <select aria-label={"Status "+t.code} className={control} disabled={w.trash||!a.move||w.busy} value={t.status}
      onChange={e=>w.run({action:"move",id:t.id,fields:{status:e.target.value as Status}})}>
      {Object.entries(taskStatuses).map(([k,v])=><option key={k} value={k}>{v}</option>)}
    </select>
    <label className={"inline-flex items-center "+tones[t.priority]}><Flag size={14}/>
      <select aria-label={"Prioritas "+t.code} className={control} disabled={!edit} value={t.priority}
        onChange={e=>w.run({action:"edit",id:t.id,fields:{priority:e.target.value as Task["priority"]}})}>
        {Object.entries(priorities).map(([k,v])=><option key={k} value={k}>{v}</option>)}
      </select>
    </label>
    <button className="flex items-center -space-x-2 rounded-control hover:bg-background" disabled={w.trash||!a.write||w.busy}
      onClick={()=>w.open(t,"assign")} aria-label={"Penugasan "+t.code+": "+(t.assignees.map(m=>m.name).join(", ")||"Belum ditugaskan")}>
      {!t.assignees.length && <Users className="m-2 text-muted" size={15}/>}
      {t.assignees.slice(0,3).map(m=><Avatar key={m.id} member={w.target.members.find(x=>x.id===m.id)??{...m,division:null,avatar:null,creator:false}}/>)}
      {t.assignees.length>3 && <span className="rounded-full bg-background p-1 text-xs">+{t.assignees.length-3}</span>}
    </button>
    <button disabled={!a.write||w.busy||w.trash} onClick={()=>w.open(t,"labels")} aria-label={"Label "+t.code}
      className="flex max-w-full flex-wrap items-center gap-1 rounded-control p-1 text-xs hover:bg-background lg:max-w-52">
      <Tag size={14}/>{t.labels.map(l=><span key={l.id} className="break-all rounded px-1.5 py-1" style={{backgroundColor:l.color+"22",borderLeft:"3px solid "+l.color}}>{l.name}</span>)}
    </button>
    <Deadline key={String(t.due_date)} task={t} workspace={w}/>
  </>;
}

function Deadline({task:t,workspace:w}:RowProps){
  const [value,setValue]=useState(t.due_date??"");
  const disabled=w.trash||w.busy||!taskAccess(w.target,t,w.user).edit;
  return <form className="flex flex-wrap items-center gap-1 text-xs" onSubmit={e=>{
    e.preventDefault();
    w.run({action:"edit",id:t.id,fields:{due_date:value||null}});
  }}>
    <input type="date" aria-label={"Tenggat "+t.code} className="rounded-control p-1" disabled={disabled}
      value={value} onChange={e=>setValue(e.target.value)}/>
    {value!==(t.due_date??"") && <>
      <button disabled={disabled} className="text-primary-dark">Simpan tenggat</button>
      <button type="button" onClick={()=>setValue(t.due_date??"")}>Batal</button>
    </>}
    {t.deadline_warning && <span className="text-amber-800">Melewati tenggat Target</span>}
  </form>;
}

export function Progress({task}:{task:Task}){
  return <span className="inline-flex flex-wrap gap-1 text-xs text-muted">{progressText(task)}
    {task.missing_activity && <span className="text-amber-800">{task.children_total && task.children_total===task.children_completed?"Menunggu Aktivitas":"Perlu Aktivitas"}</span>}
  </span>;
}

function TaskRow({task:t,workspace:w,subtasks,filtered}:RowProps & {subtasks?:Task[];filtered?:boolean}){
  const [expanded,toggle]=useState(false);
  const [collapsed,collapse]=useState(false);
  const searching=filtered && !!subtasks?.length;
  const show=searching ? !collapsed : expanded;
  return <>
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border px-3 py-1.5 text-sm hover:bg-slate-50">
      {!t.parent_id && <button className="inline-flex items-center gap-1 rounded-control p-1 text-xs text-muted hover:bg-pale-green" aria-label={"Subtugas "+t.code} aria-expanded={show} onClick={()=>searching ? collapse(!collapsed) : toggle(!expanded)}>
        {show?<ChevronDown size={16}/>:<ChevronRight size={16}/>}{t.children_total || null}</button>}
      <button onClick={()=>w.open(t,"detail")} className="min-w-40 flex-1 break-words text-left font-medium hover:text-primary-dark">
        <span className="mr-2 text-xs text-muted">{t.code}</span>{t.title} <Progress task={t}/>
      </button>
      <InlineFields task={t} workspace={w}/><Menu task={t} workspace={w}/>
    </div>
    {show && <div className="ml-5 border-l border-border sm:ml-10">
      {subtasks?.map(child=><TaskRow key={child.id} task={child} workspace={w}/>)}
      {canCreateTask(w.target,w.user) && <QuickAdd workspace={w} parent={t.id}/>}
    </div>}
  </>;
}

const initial:TaskFilters={search:"",priority:"",assignee:"",sort:""};
const statusTone={todo:"bg-slate-100 text-slate-700",in_progress:"bg-blue-50 text-blue-800",completed:"bg-pale-green text-primary-dark"};

function Group({status,count,children}:{status:Status;count:number;children:ReactNode}){
  const [expanded,set]=useState(true);
  const {collapse}=usePatterns();
  return <section className="rounded-control border border-border bg-card">
    <button className="flex w-full cursor-pointer items-center gap-2 p-2.5 text-sm font-semibold" aria-expanded={expanded} onClick={()=>set(!expanded)}>
      {expanded?<ChevronDown size={16}/>:<ChevronRight size={16}/>}
      <span className={"badge "+statusTone[status]}>{taskStatuses[status]}</span>
      <span className="text-xs text-muted">{count}</span>
    </button>
    {expanded && <motion.div {...collapse}>
      {!count && <p className="border-t border-border px-4 py-3 text-xs text-muted">Tidak ada tugas dalam grup ini.</p>}
      {children}
    </motion.div>}
  </section>;
}

export function TaskGroups({workspace:w}:{workspace:Workspace}){
  const {stagger,item,press}=usePatterns();
  const [filters,setFilters]=useState(initial);
  const [adding,setAdding]=useState(false);
  const visible=visibleTasks(w.tree,filters);
  const filtered=!!(filters.search.trim()||filters.assignee||filters.priority);
  const writable=canCreateTask(w.target,w.user);
  const field="field min-w-0 max-w-full px-2 text-sm";
  return <>
    <div className="flex flex-wrap items-center gap-2">
      <label className="relative min-w-0 flex-[1_1_14rem]">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"/>
        <input type="search" className="field w-full pl-9 pr-2" aria-label="Cari tugas dan subtugas" placeholder="Cari tugas atau subtugas"
          value={filters.search} onChange={e=>setFilters({...filters,search:e.target.value})}/>
      </label>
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
      {writable && <motion.button {...press} className={primary} disabled={w.busy} aria-expanded={adding} onClick={()=>setAdding(!adding)}>
        <Plus size={16}/>{adding?"Batal":"Tambah Tugas"}
      </motion.button>}
    </div>
    {writable && adding && <div className="panel"><QuickAdd workspace={w} onAdded={()=>setAdding(false)}/></div>}
    <motion.div {...stagger} className="space-y-3">
      {(["todo","in_progress","completed"] as const).map((status,index)=>{
        const tasks=visible.roots.filter(t=>t.status===status);
        return <motion.div variants={item} custom={index} key={status}>
          <Group status={status} count={tasks.length}>
            {tasks.map(t=><TaskRow key={t.id} task={t} workspace={w} subtasks={visible.children.get(t.id)} filtered={filtered}/>)}
            {status==="todo" && writable && !adding && <QuickAdd workspace={w}/>}
          </Group>
        </motion.div>;
      })}
    </motion.div>
  </>;
}
