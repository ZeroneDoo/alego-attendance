import { bffRequest } from "@/lib/api/bff-client";

export type AuditItem = {
  id: string;
  event: string;
  time: string;
  actor: string | null;
  actor_id: number | null;
  request_id: string | null;
  outcome: "success" | "failure" | null;
  role: string | null;
  module: string;
  summary: string;
  subject_id: string | null;
  changes: { label: string; before: string; after: string }[];
};

type AuditPage = { items: AuditItem[]; modules: string[]; actions: Record<string, string>; total: number; last_page: number };
export type AuditFilters = { page: number; date: string; module: string; action?: string; search: string };

export function listAudit(params: AuditFilters, signal: AbortSignal) {
  return bffRequest<{ data: AuditPage }>("audit-trail", { params, signal }).then(result => result.data);
}
