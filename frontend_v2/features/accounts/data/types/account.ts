export const labels = {employee:"Karyawan",admin:"Admin",operator:"Operator",super_admin:"Super Admin"};
export type Role = keyof typeof labels;
export interface Account {
  id:number;
  name:string;
  email:string;
  role:Role;
  is_active:boolean;
  google_linked:boolean;
  auth_method?:"credentials"|"google";
  password_status?:"temporary"|"expired"|"permanent"|"missing"|null;
  last_login_at:string|null;
  profile_ready:boolean|null;
}
export type Filters = {page:number;search?:string;role?:string;status?:string};
export type Change =
  | {action:"create"; name:string;email:string;role:Role;password?:string}
  | {action:"edit";id:number;name:string}
  | {action:"identity";id:number;email:string;confirm:true}
  | {action:"unlink";id:number;confirm:true}
  | {action:"role";id:number;role:Role;confirm?:true}
  | {action:"deactivate"|"reactivate";id:number};
