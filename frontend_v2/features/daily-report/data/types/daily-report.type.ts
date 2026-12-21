import type { PaginatedResponse } from "@/lib/types";

export type ReportStatus = "submitted" | "pending" | "not_checked_in" | "missed" | "optional" | "exempt" | "unknown";
export type ReportInput = { title: string; description: string };
export type DailyReport = ReportInput & {
  id: number;
  employee_id: number;
  report_date: string;
  obligation?: Timing['obligation'];
  submitted_at: string;
  deadline_at_submission: string;
  created_at: string | null;
  updated_at: string | null;
};

type Timing = {
  obligation: "not_checked_in" | "optional" | "exempt" | "required" | "legacy";
  date: string;
  timezone: "Asia/Jakarta";
  server_now: string;
  deadline_at: string | null;
};

type AttendanceTimes = { manual?: boolean; corrected?: boolean; obligation: Timing['obligation']; check_in_at: string | null; check_out_at: string | null };
export type TodayReport = Timing & AttendanceTimes & {
  has_checked_in: boolean;
  status: ReportStatus;
  can_submit: boolean;
  can_edit: boolean;
  restriction_reason: "exempt" | "deadline_reached" | "not_checked_in" | null;
  report: DailyReport | null;
};

export type NoteInput = { note: string };
export type ReportNote = NoteInput & {
  id: number;
  daily_report_id: number;
  user_id: number;
  author: { id: number; name: string; role: string } | null;
  created_at: string | null;
  updated_at: string | null;
};

export type AdminReport = DailyReport & {
  employee: {
    id: number; user_id: number; employee_code: string; division_id: number | null;
    user: { id: number; name: string; is_active: boolean };
    division: { id: number; name: string } | null;
  };
};
export type ReportPage<T> = PaginatedResponse<T> & { from: number | null; to: number | null };
export type Page = { page?: number; per_page?: number };
export type HistoryParams = Page & { date?: string };
export type ListParams = HistoryParams & {
  employee_id?: number;
  division_id?: number;
  account_status?: "active" | "all";
};
export type MonitoringParams = ListParams & { status?: ReportStatus };
export type ReportMonitoring = Timing & {
  metrics: { required:number; required_submitted:number; optional:number; optional_submitted:number; exempt:number; percentage:number|null };
  summary: Record<Exclude<ReportStatus, "optional" | "exempt">, number> & { optional?: number; exempt?: number };
  employees: ReportPage<AttendanceTimes & {
    employee_id: number; employee_code: string; name: string; is_active: 0 | 1;
    division_id: number | null; division_name: string | null;
    report_id: number | null; title: string | null; submitted_at: string | null;
    status: ReportStatus;
  }>;
};
