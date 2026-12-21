import { bffRequest } from "@/lib/api/bff-client";

export type AuditItem = {
  id: string;
  event: string;
  time: string;
  actor: string | null;
  role: string | null;
  module: string;
  summary: string;
};

type AuditPage = { items: AuditItem[]; modules: string[]; total: number; last_page: number };
export type AuditFilters = { page: number; date: string; module: string; search: string };

export function listAudit(params: AuditFilters, signal: AbortSignal) {
  return bffRequest<{ data: AuditPage }>("audit-trail", { params, signal }).then(result => result.data);
}
