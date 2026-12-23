export const priorities = { urgent: "Mendesak", high: "Tinggi", normal: "Normal", low: "Rendah" };
export const statuses = { todo: "Belum dimulai", in_progress: "Dikerjakan", completed: "Selesai" };
export type Choice = { id: number; name: string };
export type Category = Choice & { color: string; icon: string; archived_at: string | null };
export type Member = Choice & { division: string | null; creator: boolean; avatar: string | null };
export type Target = {
  id: number; code: string; title: string; description: string | null;
  customer_id: number | null; category_id: number | null;
  customer: (Choice & { archived_at: string | null }) | null; category: Category | null;
  priority: keyof typeof priorities; status: keyof typeof statuses; progress_percent: number;
  start_date: string; end_date: string | null; has_cover: boolean; revision: number;
  creator: Choice; created_by: number; members: Member[];
  created_at: string; updated_at: string; archived_at: string | null;
};
export type Filters = { page: number; search?: string; category_id?: string; employee_id?: number; status?: string; priority?: string; archived: number };
export type Page<T> = { data: T[]; current_page: number; last_page: number };
export type Change = { kind: "targets" | "target-categories" } & (
  { id: number; action: "archive" | "restore"; revision?: number } | { id?: number; form: FormData });
