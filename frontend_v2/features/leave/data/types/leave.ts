export type Category = "permission" | "sick" | "leave";
export type Filters = { page: number; search?: string; division_id?: number; date?: string; category?: string; status?: string };
export type Leave = {
  id: number; employee_id: number; name: string; division: string | null; category: Category;
  start_date: string; end_date: string; duration: number; cancelled_at: string | null; version: number;
};
export type Detail = Leave & {
  reason: string; days: string[]; cancellation_reason: string | null; has_attachment: boolean;
  history: { name: string; occurred_at: string; action: "created" | "updated" | "cancelled"; reason: string | null }[];
};
export type Result = { summary: Partial<Record<Category, number>>; records: {
  data: Leave[]; current_page: number; last_page: number; total: number;
} };
export type Preview = { effective: string[]; excluded: Record<string, string> };
export type Mutation = { id?: number; form: FormData } | { id: number; version: number; cancellation_reason: string };
