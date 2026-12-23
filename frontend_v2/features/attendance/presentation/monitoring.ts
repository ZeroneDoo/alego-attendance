import type { AttendanceCell, DailyMonitoringSummary, MonitoringParams } from "../data/types/attendance.type";

export function shiftDate(date: string, days: number) {
  const day = new Date(date + "T00:00:00Z");
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

export function monday(date: string) {
  const weekday = new Date(date + "T00:00:00Z").getUTCDay();
  return shiftDate(date, -((weekday + 6) % 7));
}

export function dailyTotals(day: DailyMonitoringSummary) {
  return [day.population ?? day.checked_in + day.no_check_in + (day.on_leave ?? 0), day.checked_in, day.checked_out, day.no_check_in];
}

export function cellLabel(record: AttendanceCell | undefined, future: boolean) {
  if (!record) return future ? "Mendatang" : "Tanpa catatan";
  return record.status === "completed" ? "Selesai" : "Belum keluar";
}

export type Filters = {
  account_status: "active" | "all";
  division_id?: number;
  employee_id?: number;
  page: number;
  per_page: number;
};

export const initialFilters: Filters = { account_status: "active", page: 1, per_page: 10 };

export function updateFilters(filters: Filters, changes: Partial<Filters>): Filters {
  const clearEmployee = "account_status" in changes || "division_id" in changes;
  return { ...filters, ...(clearEmployee ? { employee_id: undefined } : {}), page: 1, ...changes };
}

export function monitoringParams(filters: Filters, date: string): MonitoringParams {
  return { ...filters, week_start: monday(date) };
}

export function employeeSearch(filters: Filters, search: string) {
  return {
    role: "employee" as const, status: filters.account_status,
    division_id: filters.division_id?.toString(), search: search.trim(), per_page: 10,
  };
}
