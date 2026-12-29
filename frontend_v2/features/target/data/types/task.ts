import type { Actor as TaskActor } from "@/features/activity/data/types/activity";
import type { Choice, Target } from "./target";

export const taskStatuses = {todo:"Belum Dimulai", in_progress:"Berjalan", completed:"Selesai"};
export type Status = keyof typeof taskStatuses;
export type Label = Choice & {color:string};
export type LabelDefinition = Label & {created_by:number};
export type Task = {
  id:number; code:string; parent_id:number|null; title:string; description:string|null;
  status: Status; priority:Target["priority"]; start_date:string|null; due_date:string|null;
  created_by:number; deleted_by:number|null; deleted_at:string|null;
  assignees:Choice[]; labels:Label[]; deadline_warning:boolean;
  activities_count?:number; attachments_count?:number;
  children_total?:number; children_completed?:number; progress_percent?:number; missing_activity?:boolean;
};
export type Edit = Partial<Pick<Task,"title"|"description"|"priority"|"start_date"|"due_date">> & { label_ids?:number[] };
export type Placement={status:Status;before_id?:number;after_id?:number};
export type Command =
  | {action:"create"; fields:{title:string;parent_id?:number}}
  | {action:"label"; fields:Omit<Label,"id">}
  | {action:"editLabel"; id:number; fields:Omit<Label,"id">}
  | {action:"deleteLabel"; id:number; fields?:never}
  | {action:"edit"; id:number; fields:Edit}
  | {action:"move"; id:number; fields:Placement}
  | {action:"assign"; id:number; fields:{assignee_ids:number[]}}
  | {action:"hierarchy"; id:number; fields:{parent_id:number|null}}
  | {action:"duplicate"|"restore"|"delete"; id:number; fields?:never};

export function canCreateTask(target:Target, user?:TaskActor|null) {
  if (!user || !Number.isSafeInteger(user.id) || user.id<=0 || target.archived_at) return false;
  return ["admin","super_admin"].includes(user.role) ||
    (user.role==="employee" && !!user.employee?.id && target.members.some(m=>m.id===user.employee?.id));
}

export function taskAccess(target:Target, task:Task, user?:TaskActor|null) {
  if (!user || !canCreateTask(target,user)) return {write:false,remove:false,edit:false,move:false};
  const admin = ["admin","super_admin"].includes(user.role);
  const remove = admin || task.created_by===user.id;
  const edit = remove || target.created_by===user.id;
  return {write:true, remove, edit, move:edit || task.assignees.some(a=>a.id===user.employee?.id)};
}

export function canManageLabel(target:Target, label:LabelDefinition, user:TaskActor|null|undefined){
  return !!user && canCreateTask(target,user) &&
    (user.role!=="employee" || target.created_by===user.id || label.created_by===user.id);
}

export function taskTree(rows:Task[]) {
  const children = new Map<number,Task[]>();
  for(const task of rows){
    const parent = task.parent_id ?? 0;
    if(!children.has(parent)) children.set(parent,[]);
    children.get(parent)!.push(task);
  }
  return children;
}

export type TaskFilters = {search:string; priority:string; assignee:string; sort:string};

export function visibleTasks(tree:Map<number,Task[]>, filters:TaskFilters) {
  const search=filters.search.trim().toLowerCase();
  const matches=(task:Task)=>
    (!filters.priority || task.priority===filters.priority) &&
    (!filters.assignee || (filters.assignee==="none" ? !task.assignees.length :
      task.assignees.some(person=>String(person.id)===filters.assignee))) &&
    (!search || [task.code,task.title,...task.labels.map(label=>label.name),...task.assignees.map(person=>person.name)]
      .some(value=>value.toLowerCase().includes(search)));
  const children=new Map<number,Task[]>();
  const roots=(tree.get(0)??[]).filter(task=>{
    const subs=(tree.get(task.id)??[]).filter(matches);
    if (subs.length) children.set(task.id,subs);
    return matches(task) || subs.length>0;
  });
  if (filters.sort==="deadline") roots.sort((a,b)=>{
    if (!a.due_date || !b.due_date) return Number(!a.due_date)-Number(!b.due_date);
    return a.due_date.localeCompare(b.due_date);
  });
  if (filters.sort==="title") roots.sort((a,b)=>a.title.localeCompare(b.title,"id"));
  return {roots,children};
}

export function progressText(task:Task) {
  if(!task.children_total || task.progress_percent == null) return "";
  return task.children_completed+"/"+task.children_total+" · "+Number(task.progress_percent.toFixed(1))+"%";
}

export const targetScope = (user:{id:number;role:string})=>["targets",user.id,user.role];

export function taskRequest(revision:number,input:Command){
    const {action,fields}=input;
    if(action==="editLabel" || action==="deleteLabel"){
      return {method:action==="editLabel"?"PATCH":"DELETE", path:"labels/"+input.id,
        body:JSON.stringify({...fields,revision})} as const;
    }
    const method=action==="delete"?"DELETE":action==="edit"?"PATCH":"POST";
    const path="id" in input ? "tasks/"+input.id+(method==="POST"?"/"+action:"") : action==="label"?"labels":"tasks";
    return {method,path,body:JSON.stringify({...fields,revision})} as const;
}

export const taskViewKey=(account:number,target:number)=>`alego:tasks:${account}:${target}`;
export function preferredView(key:string){
  try { return localStorage.getItem(key)==="List"?"List":"Board"; }
  catch { return "Board"; }
}

export function taskGroups(roots:Task[]){
  return (Object.keys(taskStatuses) as Status[]).map(status=>({
    status,tasks:roots.filter(t=>t.status===status && t.parent_id===null)
  }));
}

const calendarDate=new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Jakarta"});
export function taskDate(value?:string|null){
  return value?calendarDate.format(new Date(value+"T00:00:00+07:00")):"Belum diatur";
}

export function taskDeadline(task:Task,today:string){
  const date=task.due_date;
  if(!date) return {tone:"text-muted",label:"Tanpa tenggat"};
  if(task.status==="completed") return {tone:"text-emerald-700",label:"Selesai"};
  if(isOverdue(task,today)) return {tone:"text-red-700",label:"Terlambat"};
  if(date===today) return {tone:"text-amber-700",label:"Hari ini"};
  return {tone:"text-slate-600",label:"Mendatang"};
}

export function isOverdue(task:Task,now:Date|string=new Date()){
  const today=typeof now==="string"?now:now.toLocaleDateString("sv-SE",{timeZone:"Asia/Jakarta"});
  return !!task.due_date&&task.status!=="completed"&&task.due_date<today;
}

export function currentDrag(task:Task,revision:number,current:Task|undefined,currentRevision:number){
  return current?.id===task.id && current.parent_id===task.parent_id && current.status===task.status && revision===currentRevision;
}

export function placement(rows:Task[],task:Task,status:Status,index:number,manual:boolean):Placement|null {
  if(task.parent_id!==null && (!manual || status!==task.status)) return null;
  if(!manual) return status===task.status?null:{status};
  const group=rows.filter(row=>row.parent_id===task.parent_id && row.status===status);
  if(status===task.status && (!group.some(row=>row.id===task.id)||group[index]?.id===task.id)) return null;
  const peers=group.filter(row=>row.id!==task.id);
  return {status,after_id:peers[index-1]?.id,before_id:peers[index]?.id};
}

export function rollbackMove<T>(current:T|undefined,snapshot:{original:T;optimistic:T|undefined}){
  return current!==undefined && current===snapshot.optimistic ? snapshot.original : undefined;
}

export function previewMove(rows:Task[],id:number,fields:Placement){
  const task=rows.find(row=>row.id===id);
  if(!task) return rows;
  const next=rows.filter(row=>row.id!==id);
  const index=fields.before_id?next.findIndex(row=>row.id===fields.before_id)
    :fields.after_id?next.findIndex(row=>row.id===fields.after_id)+1:next.length;
  if(index<0 || (fields.after_id && index===0)) return rows;
  const neighbor=fields.before_id?next[index]:fields.after_id?next[index-1]:undefined;
  if(neighbor && (neighbor.parent_id!==task.parent_id || neighbor.status!==fields.status)) return rows;
  next.splice(index,0,{...task,status:fields.status});
  return next;
}

export function transitionIssue(task:Task,status:Status,children:Task[]){
  if(status===task.status) return "";
  if(status==="completed" && ((task.children_completed??0)<(task.children_total??0)||children.some(c=>c.status!=="completed")))
    return "Selesaikan semua subtugas terlebih dahulu.";
  if(task.status==="completed" && children.length) return "Buka kembali subtugas terlebih dahulu.";
  if(status==="todo" && children.some(c=>c.status!=="todo")) return "Subtugas sudah berjalan.";
  return "";
}

export function needsActivity(task:Task,status:Status){
  return status==="completed" && task.status!==status && !!task.missing_activity;
}

export type Move=Extract<Command,{action:"move"}>;
export type MoveIntent=Move & {parent:number|null;sequence:number};

// Rebuild the neighboring pair after an earlier move failed or another member wrote.
export function projectMove(rows:Task[],intent:MoveIntent){
  const task=rows.find(t=>t.id===intent.id);
  const {status,before_id,after_id}=intent.fields;
  if(!task||task.parent_id!==intent.parent||needsActivity(task,status)||
    transitionIssue(task,status,rows.filter(t=>t.parent_id===intent.id))) return null;
  const siblings=rows.filter(t=>t.parent_id===intent.parent&&t.status===status);
  const peers=siblings.filter(t=>t.id!==task.id);
  let fields:Placement={status};
  if(before_id||after_id){
    const right=peers.findIndex(t=>t.id===before_id);
    const left=peers.findIndex(t=>t.id===after_id);
    if(left<0&&right<0) return null;
    const index=right>=0?right:left+1;
    if(siblings[index]?.id===task.id) return {rows,fields};
    fields={status,before_id:peers[index]?.id,after_id:peers[index-1]?.id};
  }else if(task.status===status) return {rows,fields};
  return {rows:previewMove(rows,task.id,fields),fields};
}

export function taskMetadata(task:Task){
  const items:{kind:"activities"|"attachments"|"subtasks";value:string;label:string}[]=[];
  const {activities_count:activities,attachments_count:files,children_total:total,children_completed:done}=task;
  if(activities && activities>0) items.push({kind:"activities",value:String(activities),label:activities+" aktivitas"});
  if(files && files>0) items.push({kind:"attachments",value:String(files),label:files+" lampiran"});
  if(total && total>0 && done!=null) items.push({kind:"subtasks",value:done+"/"+total,label:done+" dari "+total+" subtugas selesai"});
  return items;
}
