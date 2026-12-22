import type {Target} from "@/features/target/data/types/target";
import type {Task} from "@/features/target/data/types/task";

export const activityFields = ["type","title","description","outcome","activity_date","activity_time",
  "follow_up_date","follow_up_notes","revision","attachments[]"] as const;
export const activityFilters = ["from","to","type","created_by","page","per_page"] as const;
export const types = {
  phone:"Telepon", whatsapp:"WhatsApp", email:"Email", meeting:"Pertemuan", visit:"Kunjungan",
  follow_up:"Tindak lanjut", task_work:"Pengerjaan tugas", note:"Catatan", other:"Lainnya",
};
export const followUps = {
  upcoming:["Mendatang","bg-blue-50 text-blue-700"],
  due_today:["Hari ini","bg-amber-50 text-amber-800"],
  overdue:["Terlewat","bg-rose-50 text-rose-700"],
} as const;

export type Context = {kind:"global"} | {kind:"customer";id:number;archived:boolean}
  | {kind:"target";target:Target;task?:Task;trash?:boolean};
export type Attachment = {id:number;mime:string;size:number};
export type Activity = {
  id:number; target_id:number|null; customer_id:number|null; task_id:number|null; revision:number|null;
  created_by:number|null; creator:{name:string;avatar:string|null}|null; read_only:boolean;
  updated_by:number|null; created_at:string|null; updated_at:string|null;
  title:string; description:string|null; outcome:string|null; type:keyof typeof types|null;
  activity_date:string; activity_time:string|null; follow_up_date:string|null; follow_up_notes:string|null;
  follow_up_status:keyof typeof followUps|null; attachments:Attachment[];
};
export type Filters = {page:number;from?:string;to?:string;type?:string;created_by?:string};
export type Change = {action:"create"|"edit"|"delete";row?:Activity;body?:FormData;revision?:number};
export type Actor = {id:number;role:string;employee?:{id?:number}|null};

export function canReadActivities(user:Actor|null|undefined):user is Actor {
  if (!user || !Number.isSafeInteger(user.id) || user.id <= 0) return false;
  if (user.role === "employee") {
    const id = user.employee?.id;
    return id !== undefined && Number.isSafeInteger(id) && id > 0;
  }
  return user.role === "admin" || user.role === "super_admin";
}

export function writable(ctx:Context) {
  return ctx.kind==="target" ? !ctx.target.archived_at&&!ctx.trash : ctx.kind==="customer"&&!ctx.archived;
}
export function mayEdit(user:Actor,row:Activity) {
  return !row.read_only && (["admin","super_admin"].includes(user.role) ||
    (user.role==="employee" && user.id===row.created_by));
}
export function timelinePath(ctx:Context){
  if(ctx.kind==="global") return "activities";
  if(ctx.kind==="customer") return "customers/"+ctx.id+"/activities";
  return "targets/"+ctx.target.id+(ctx.task?"/tasks/"+ctx.task.id:"")+"/activities";
}
export function activityKeys(user:Actor|null|undefined, target?:number|null){
  if (!canReadActivities(user)) return [];
  const scope=["activities",user.id,user.role];
  if(!target) return [scope];
  const base=["targets",user.id,user.role];
  return [scope,[...base,"detail",target],[...base,"tasks",target],[...base,"list"]];
}
export function grouped(rows:Activity[]) {
  const groups=new Map<string,Activity[]>();
  for(const row of rows){
    const day=row.activity_date;
    if(!groups.has(day)) groups.set(day,[]);
    groups.get(day)!.push(row);
  }
  return [...groups];
}
export function wibParts(date:Date){
  const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Jakarta",year:"numeric",month:"2-digit",day:"2-digit",
    hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(date);
  const p=Object.fromEntries(parts.map(v=>[v.type,v.value]));
  return {date:[p.year,p.month,p.day].join("-"),time:p.hour+":"+p.minute};
}
export function uploadError(existing:number,files:File[]){
  if(existing+files.length>5) return "Maksimal lima lampiran termasuk berkas lama.";
  for(const file of files){
    if(!["image/jpeg","image/png","image/webp","application/pdf"].includes(file.type)) return "Gunakan JPEG, PNG, WebP atau PDF.";
    if(file.size>5*1024*1024 || !file.size) return "Berkas harus berisi data dan maksimal 5 MiB.";
  }
}
export function activityBody(form:FormData,files:File[],removed:number[],revision?:number,complete=false){
  if(revision!=null) form.set("revision",String(revision));
  if(complete) form.set("complete_task","1");
  for(const file of files) form.append("attachments[]",file);
  for(const id of removed) form.append("remove_attachment_ids[]",String(id));
  return form;
}
