import type { QueryClient } from "@tanstack/react-query";
import type { HistoryParams, MonitoringParams, Page } from "../../data/types/daily-report.type";

export function access(user: { id: number; role: string; is_active: boolean } | null) {
  return {
    id: user?.id ?? 0,
    personal: !!user?.is_active && user.role === "employee",
    admin: !!user?.is_active && ["admin", "super_admin"].includes(user.role),
  };
}

const personal = (user: number) => ["daily-reports", user, "personal"] as const;
const admin = (user: number) => ["daily-reports", user, "admin"] as const;
export const reportKeys = {
  today: (user: number) => [...personal(user), "today"],
  history: (user: number, filters?: HistoryParams) => [...personal(user), "history", ...(filters ? [filters] : [])],
  detail: (user: number, id: number, staff = false) => [...(staff ? admin(user) : personal(user)), "detail", id],
  notes: (user: number, id: number, staff: boolean, page?: Page) =>
    [...(staff ? admin(user) : personal(user)), "notes", id, ...(page ? [page] : [])],
  list: (user: number, filters: MonitoringParams, monitoring: boolean) =>
    [...admin(user), monitoring ? "monitoring" : "list", filters],
};

export async function refreshReports(client: QueryClient, user: number, id?: number) {
  await Promise.all([
    client.invalidateQueries({ queryKey: reportKeys.today(user) }),
    client.invalidateQueries({ queryKey: reportKeys.history(user) }),
    id && client.invalidateQueries({ queryKey: reportKeys.detail(user, id) }),
  ]);
}

export async function refreshNotes(client: QueryClient, user: number, report: number) {
  const queryKey = reportKeys.notes(user, report, true);
  await client.cancelQueries({ queryKey });
  await client.invalidateQueries({ queryKey });
}
