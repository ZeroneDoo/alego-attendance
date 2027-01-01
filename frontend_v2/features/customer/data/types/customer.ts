export const statuses = { prospect: "Prospek", active: "Aktif", inactive: "Tidak aktif" };
export const sources = ["Instagram", "WhatsApp", "TikTok", "Website", "Referral", "Kunjungan Langsung", "Event", "Lainnya"] as const;
export type Category = { id: number; name: string; description?: string | null; archived_at: string | null };
export type Customer = {
  id: number; code: string; name: string; category_id: number; category: Category;
  status: keyof typeof statuses; source: typeof sources[number] | null;
  can_record_activity?: boolean; has_logo: boolean; created_by: number; creator: { id: number; name: string };
  created_at: string; updated_at: string; archived_at: string | null;
} & Record<"pic" | "whatsapp" | "email" | "instagram" | "tiktok" | "facebook" | "website" |
  "province" | "city" | "address" | "maps_url" | "notes", string | null>;

export type Filters = { page: number; archived: number; search?: string; category_id?: string; status?: string; source?: string };
export type Listing = { summary: Partial<Record<Customer["status"] | "total", number>>;
  records: { data: Customer[]; current_page: number; last_page: number } };
export type Change = { kind: "customers" | "customer-categories" } & (
  { id: number; action: "archive" | "restore" } | { id?: number; form: FormData });
export type Match = Pick<Customer, "id" | "name" | "code">;
export type Saved = { id: number } | { duplicates: Match[] };
