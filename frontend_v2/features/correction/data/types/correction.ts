export const actions = {
  manual: "Pencatatan manual", check_in: "Koreksi masuk", check_out: "Koreksi keluar",
  both: "Koreksi masuk dan keluar", remove_checkout: "Penghapusan check-out",
};
export type Filters = { page: number; date?: string; division_id?: number; search?: string; action?: string };
export type Event = {
  id: number; employee_name: string; actor_name: string; actor_role: "super_admin" | "admin";
  attendance_date: string; action: keyof typeof actions; occurred_at: string;
  before_in: string | null; before_out: string | null; after_in: string; after_out: string | null;
};
type Evidence = { at: string | null; latitude: string | null; longitude: string | null; address: string | null; has_photo: boolean };
export type Detail = Event & { reason: string | null; evidence: { in: Evidence; out: Evidence } };
export type History = { data: Event[]; current_page: number; last_page: number; total: number };
type Times = { check_in: string; check_out: string | null; reason: string | null };
export type Change = { id: number; fields: Times & { version: number; remove_checkout: boolean } } |
  { id?: undefined; fields: Times & { employee_id: number; date: string } };
