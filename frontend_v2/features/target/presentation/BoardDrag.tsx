import {createContext,useCallback,useContext,useRef,useState,type ReactNode} from "react";
import {createPortal} from "react-dom";
import {DndContext,DragOverlay,MouseSensor,TouchSensor,KeyboardSensor,useSensor,useSensors,
  type CollisionDetection,type KeyboardCoordinateGetter} from "@dnd-kit/core";
import {useSortable} from "@dnd-kit/sortable";
import {useReducedMotion} from "motion/react";
import {currentDrag,placement,taskAccess,taskStatuses,transitionIssue,type Status,type Task} from "../data/types/task";
import {TaskMetadata} from "./TaskMetadata";
import type {Workspace} from "./TaskRows";

type Slot={status:Status;index:number};
type Pick={task:Task;revision:number;width:number;height:number};
type BoardState={manual:boolean;active?:Task;afterId?:number;restoreOnCancel:(status:Status,restore:()=>void)=>void;beforeId?:number;slot?:Slot;issue?:string;workspace:Workspace};
const DragState=createContext<BoardState|null>(null);
export function useBoardDrag(){return useContext(DragState)!;}
const statuses=Object.keys(taskStatuses) as Status[];
const instructions="Tekan spasi untuk mengangkat tugas. Panah kiri dan kanan memilih kolom, atas dan bawah memilih posisi. Spasi untuk meletakkan, Escape untuk membatalkan.";

export function TaskDrag({workspace:w,manual,board,children}:{workspace:Workspace;manual:boolean;board:boolean;children:ReactNode}){
  const [pick,setPick]=useState<Pick>();
  const [slot,show]=useState<Slot>();
  const destination=useRef<Slot|undefined>(undefined);
  const keyboard=useRef(false);
  const reduced=useReducedMotion();
  const temporary=useRef(new Map<Status,()=>void>());
  const restoreOnCancel=useCallback((status:Status,restore:()=>void)=>{
    temporary.current.set(status,restore);
  },[]);
  const lookup=new Map(Array.from(w.tree.values()).flat().map(t=>[t.id,t]));
  const family=(id:number)=>w.tree.get(lookup.get(id)?.parent_id??0)??[];
  const peers=(status:Status,id:number)=>family(id).filter(t=>t.status===status&&t.id!==id);
  const coordinates:KeyboardCoordinateGetter=(event,{context})=>{
    const current=destination.current;
    if(!context.active||!current||!event.code.startsWith("Arrow")) return;
    event.preventDefault();
    const offset=event.code==="ArrowLeft"?-1:event.code==="ArrowRight"?1:0;
    const child=lookup.get(Number(context.active.id))?.parent_id;
    if(child&&offset) return;
    const status=statuses[statuses.indexOf(current.status)+offset];
    if(!status || (!child&&(!context.droppableRects.get(status) || context.droppableContainers.get(status)?.disabled))) return;
    const rows=peers(status,Number(context.active.id));
    const delta=event.code==="ArrowUp"?-1:event.code==="ArrowDown"?1:0;
    const index=manual?Math.max(0,Math.min(rows.length,current.index+delta)):rows.length;
    const rect=context.droppableRects.get(rows[index]?.id??rows.at(-1)?.id??status);
    const targetRect=rect??context.droppableRects.get(status);
    if(!targetRect) return;
    destination.current={status,index};
    show(destination.current);
    return {x:targetRect.left,y:index===rows.length?targetRect.bottom-12:targetRect.top};
  };
  const sensors=useSensors(useSensor(MouseSensor,{activationConstraint:{distance:7}}),
    useSensor(TouchSensor,{activationConstraint:{delay:225,tolerance:7}}),
    useSensor(KeyboardSensor,{coordinateGetter:coordinates}));
  const detect:CollisionDetection=({active,pointerCoordinates:p,droppableRects:rects})=>{
    if(!keyboard.current){
      const task=lookup.get(Number(active.id));
      const status=p&&(task?.parent_id?task.status:statuses.find(s=>{
        const r=rects.get(s);
        return r&&p.x>=r.left&&p.x<=r.right&&p.y>=r.top&&p.y<=r.bottom;
      }));
      if(task?.parent_id && !family(task.id).some(row=>{
        const r=rects.get(row.id);
        return p&&r&&row.status===task.status&&p.x>=r.left&&p.x<=r.right&&p.y>=r.top&&p.y<=r.bottom;
      })){destination.current=undefined;return [];}
      if(!status || !p){destination.current=undefined;return [];}
      const rows=peers(status,Number(active.id));
      const next=manual?rows.findIndex(t=>{
        const r=rects.get(t.id);
        return r&&p.y<r.top+r.height/2;
      }):-1;
      destination.current={status,index:next<0?rows.length:next};
    }
    const dest=destination.current;
    if(!dest) return [];
    const rows=peers(dest.status,Number(active.id));
    const child=lookup.get(Number(active.id))?.parent_id;
    const next=rows[dest.index]?.id;
    return [{id:next&&rects.has(next)?next:child?(rows.at(-1)?.id??active.id):dest.status}];
  };
  function preview(){
    const next=destination.current;
    show(old=>old?.status===next?.status&&old?.index===next?.index?old:next);
  }
  const issue=slot&&pick?transitionIssue(pick.task,slot.status,w.tree.get(pick.task.id)??[]):
    pick?.task.parent_id?"Pindahkan hanya di antara subtugas dengan induk dan status yang sama.":"";
  const beforeId=manual&&slot&&pick?peers(slot.status,pick.task.id)[slot.index]?.id:undefined;
  function finish(drop:boolean){
    const dest=destination.current;
    temporary.current.forEach((restore,status)=>{
      if(!drop||dest?.status!==status||issue) restore();
    });
    temporary.current.clear();
    setPick(undefined);show(undefined);destination.current=undefined;
    w.dragging(false);
    if(!pick) return;
    const {task,revision}=pick;
    if(keyboard.current) requestAnimationFrame(()=>{
      if(!document.querySelector('dialog[open], [data-slot="sheet-content"], [data-slot="dialog-content"], [role="alertdialog"]')) document.getElementById("task-card-"+task.id)?.focus();
    });
    if(!drop||!dest) return;
    const current=lookup.get(task.id);
    if(!current||!currentDrag(task,revision,current,w.dragRevision)||!taskAccess(w.target,current,w.user).move){
      w.reject("Tugas atau hak akses berubah. Periksa kembali daftar.");return;
    }
    const fields=placement(family(current.id),current,dest.status,dest.index,manual);
    if(fields) void w.run({action:"move",id:task.id,fields},w.revision);
  }
  return <DndContext sensors={sensors} collisionDetection={detect} autoScroll={{threshold:{x:0.15,y:0.15}}}
    accessibility={{restoreFocus:false,screenReaderInstructions:{draggable:instructions},announcements:{
      onDragStart:({active})=>"Mengangkat "+lookup.get(Number(active.id))?.title,
      onDragOver:()=>destination.current?taskStatuses[destination.current.status]+(manual?", posisi "+(destination.current.index+1):""):"Di luar kolom",
      onDragEnd:({over})=>over?"Tujuan dipilih.":"Pemindahan dibatalkan.",
      onDragCancel:()=>"Pemindahan dibatalkan.",
    }}}
    onDragStart={({active,activatorEvent})=>{
      const task=lookup.get(Number(active.id));
      const trigger=document.getElementById("task-card-"+active.id);
      const rect=(trigger?.closest("[data-drag-row]")??trigger)?.getBoundingClientRect();
      if(!task||!rect) return;
      keyboard.current=activatorEvent.type==="keydown";
      destination.current={status:task.status,index:family(task.id).filter(t=>t.status===task.status).indexOf(task)};
      setPick({task,revision:w.dragRevision,width:rect.width,height:rect.height});
      w.dragging(true);
    }}
    onDragMove={preview} onDragOver={preview} onDragCancel={()=>finish(false)} onDragEnd={({over})=>finish(!!over)}>
    <span role="status" className="sr-only">{issue||(!manual&&slot&&pick?.task.status===slot.status?"Urutan manual dinonaktifkan.":"")}</span>
    <DragState.Provider value={{beforeId,slot,issue,workspace:w,manual,active:pick?.task,
      afterId:!beforeId&&manual&&slot&&pick?peers(slot.status,pick.task.id).at(-1)?.id:undefined,
      restoreOnCancel}}>{children}</DragState.Provider>
    {pick&&createPortal(<DragOverlay dropAnimation={null} transition={reduced?"none":undefined}>
      <div style={{width:pick.width,height:board?pick.height:undefined,rotate:reduced||!board?"none":"1deg"}}
        className={"cursor-grabbing overflow-hidden rounded-xl border border-emerald-400 bg-card text-sm "+(board?"p-3 shadow-xl":"flex items-center gap-2 px-3 py-2 shadow-md")}>
        <span className="text-xs text-muted">{pick.task.code}</span>
        <p className={board?"mt-1 font-semibold wrap-anywhere":"truncate font-semibold"}>{pick.task.title}</p>
        {!issue&&<TaskMetadata task={pick.task}/>}
        {issue&&<p className="text-xs text-rose-700">{issue}</p>}
      </div>
    </DragOverlay>,document.body)}
  </DndContext>;
}

export function useCardDrag(task:Task){
  const {workspace:w,manual}=useBoardDrag();
  const eligible=(!task.parent_id||(manual&&(w.tree.get(task.parent_id)??[]).some(t=>t.status===task.status&&t.id!==task.id)))&&taskAccess(w.target,task,w.user).move;
  const sortable=useSortable({id:task.id,disabled:{draggable:!eligible||w.busy,droppable:false}});
  return {...sortable,eligible};
}
