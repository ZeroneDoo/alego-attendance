import type { TodayReport, ReportInput, DailyReport } from "../data/types/daily-report.type";

export function action(today: TodayReport) {
  if (!today.has_checked_in || !today.deadline_at || !(Date.parse(today.deadline_at) > Date.parse(today.server_now))) return null;
  if ((today.status === "pending" || today.status === "optional") && today.can_submit && !today.report) return "create";
  if (today.status === "submitted" && today.can_edit && today.report?.report_date === today.date) return "update";
  return null;
}

export function boundary(today: Pick<TodayReport, "date" | "deadline_at" | "server_now">) {
  const now = Date.parse(today.server_now);
  const end = Date.parse(today.deadline_at ?? "");
  const midnight = Date.parse(today.date + "T00:00:00+07:00") + 86400000;
  return Math.min(midnight, end > now ? end : Infinity) - now;
}

export function valid(input: ReportInput) {
  return !!input.title.trim() && !!input.description.trim() &&
    Array.from(input.title).length <= 255 && Array.from(input.description).length <= 10000;
}

export function same(input: ReportInput, report: DailyReport | null) {
  return !!report && input.title.trim() === report.title && input.description.trim() === report.description;
}

export const mutationPolicy = { retry: false, networkMode: "always", gcTime: 0 } as const;
