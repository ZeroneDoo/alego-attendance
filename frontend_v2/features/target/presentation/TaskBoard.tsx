import {useState,type ReactNode} from "react";
import {ChevronDown,ChevronRight,Circle,CircleCheck,CircleDot} from "lucide-react";
import {useDroppable} from "@dnd-kit/core";
import {SortableContext} from "@dnd-kit/sortable";
import {useBoardDrag,useCardDrag} from "./BoardDrag";
import {motion} from "motion/react";
import {usePatterns} from "@/components/ui/motion";
import {Skeleton} from "@/components/ui/Skeleton";
import {taskMetadata,taskStatuses,type Status,type Task} from "../data/types/task";

export const boardGrid="grid min-w-0 max-w-full grid-cols-[repeat(3,minmax(300px,1fr))] items-stretch gap-4 overflow-x-auto overscroll-x-contain scroll-px-1 pb-3";
const columns={
  todo:["bg-slate-100 text-slate-700",Circle],
  in_progress:["bg-blue-50 text-blue-800",CircleDot],
  completed:["bg-emerald-50 text-emerald-800",CircleCheck],
} as const;

export function TaskBoardSkeleton(){
  return <div className={boardGrid} aria-label="Memuat papan tugas">
    {Object.keys(columns).map(key=><div key={key} className="space-y-3 rounded-xl bg-slate-50 p-3">
      <Skeleton className="h-6 w-36"/><Skeleton className="h-36 rounded-xl"/><Skeleton className="h-28 rounded-xl"/>
    </div>)}
  </div>;
}

export function TaskBoardColumn({status,count,children,tasks}:{status:Status;count:number;children:ReactNode;tasks:Task[]}){
  const [expanded,toggle]=useState(true);
  const {collapse,press}=usePatterns();
  const [tone,Icon]=columns[status];
  const {slot,issue,beforeId}=useBoardDrag();
  const {setNodeRef}=useDroppable({id:status,disabled:!expanded});
  const active=expanded&&slot?.status===status;
  return <section ref={setNodeRef} data-column-id={status} className={"h-full min-h-28 rounded-xl p-2.5 transition-colors duration-200 motion-reduce:transition-none "+tone+
    (active?(issue?" ring-2 ring-inset ring-rose-500":" ring-2 ring-inset ring-emerald-500"):"")}>
    <motion.button {...press} aria-expanded={expanded} onClick={()=>toggle(!expanded)}
      className="flex w-full items-center gap-2 rounded-control p-1 text-sm font-semibold focus-visible:ring-2">
      {expanded?<ChevronDown size={16}/>:<ChevronRight size={16}/>}
      <Icon size={16}/>{taskStatuses[status]}
      <span className="ml-auto rounded-full bg-white/80 px-2 text-xs">{count}</span>
    </motion.button>
    {expanded && <motion.div {...collapse} className="mt-2 space-y-2.5 text-slate-900">
      {!count && <p className="rounded-control border border-dashed border-current/20 py-4 text-center text-xs text-muted">Tidak ada tugas</p>}
      <SortableContext items={tasks.map(t=>t.id)} strategy={()=>null}>
        {children}
      </SortableContext>
      {active&&!beforeId&&!issue&&<div className="h-1 rounded-full bg-emerald-500"/>}
    </motion.div>}
  </section>;
}

export function TaskBoardCard({task,open,header,children}:{task:Task;open:()=>void;header:ReactNode;children:ReactNode}){
  const {setNodeRef,setActivatorNodeRef,attributes,listeners,isDragging}=useCardDrag(task);
  const {issue,beforeId}=useBoardDrag();
  const before=!issue&&beforeId===task.id;
  return <article ref={setNodeRef} data-task-id={task.id} data-before={!!before} data-dragging={isDragging} className="relative data-[dragging=true]:opacity-30 data-[before=true]:before:absolute data-[before=true]:before:-top-2 data-[before=true]:before:inset-x-0 data-[before=true]:before:h-1 data-[before=true]:before:rounded-full data-[before=true]:before:bg-emerald-500 rounded-xl border border-border bg-card p-3 shadow-sm transition-colors duration-200 ease-out hover:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-600 motion-reduce:transition-none">
    <div className="flex items-center gap-1 text-xs text-muted">{header}</div>
    <div ref={setActivatorNodeRef} id={"task-card-"+task.id} {...attributes} {...listeners}
      title={taskMetadata(task).map(item=>item.label).join(" · ")||undefined}
      aria-label={task.code+" "+task.title} aria-disabled={undefined}
      aria-roledescription={listeners?"Kartu tugas yang dapat dipindah":"Kartu tugas"}
      className={"absolute inset-0 rounded-xl "+(listeners?"cursor-grab active:cursor-grabbing":"cursor-pointer")}
      onClick={open} onKeyDown={e=>{if(listeners) listeners.onKeyDown(e); else if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}}}/>
    <button onClick={open} className="relative my-1 block text-left text-sm font-semibold wrap-anywhere focus-visible:z-10">
      {task.title}
    </button>
    {children}
  </article>;
}
