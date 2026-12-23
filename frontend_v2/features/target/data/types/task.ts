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
  children_total?:number; children_completed?:number; progress_percent?:number; missing_activity?:boolean;
};
export type Edit = Partial<Pick<Task,"title"|"description"|"priority"|"start_date"|"due_date">> & { label_ids?:number[] };
export type Command =
  | {action:"create"; fields:{title:string;parent_id?:number}}
  | {action:"label"; fields:Omit<Label,"id">}
  | {action:"editLabel"; id:number; fields:Omit<Label,"id">}
  | {action:"deleteLabel"; id:number; fields?:never}
  | {action:"edit"; id:number; fields:Edit}
  | {action:"move"; id:number; fields:{status:Status}}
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
