import type { Category } from "@/features/leave/data/types/leave";
import type { PaginatedResponse } from "@/lib/types";
import type { EmployeeUser } from "@/features/employee/data/types/employee.type";
import type { Division } from "@/features/division/data/types/division.type";

export type AttendanceStatus = "checked_in" | "completed";
export type AttendancePhotoKind = "check-in" | "check-out";

export type CheckInPayload = {
  photo: File;
  latitude: number;
  longitude: number;
  accuracy?: number;
};
export type CheckOutPayload = CheckInPayload;

export type PersonalAttendanceParams = {
  page?: number;
  per_page?: number;
  limit?: number;
  date?: string;
  start_date?: string;
  end_date?: string;
  week_start?: string;
};

export type AttendanceParams = PersonalAttendanceParams & {
  employee_id?: number;
  division_id?: number;
  account_status?: "active" | "all";
};
export type MonitoringParams = AttendanceParams;

export interface AttendanceEmployee {
  id: number;
  user_id: number;
  division_id: number | null;
  employee_code: string | null;
  user: Pick<EmployeeUser, "name" | "is_active"> & { id: number };
  division: (Pick<Division, "name"> & { id: number }) | null;
}

export interface AttendanceCell {
  manual?: boolean;
  corrected?: boolean;
  id: number;
  employee_id: number;
  attendance_date: string;
  check_in_at: string | null;
  check_out_at?: string | null;
  status: AttendanceStatus;
  duration_seconds: number | null;
  has_check_in_photo: boolean;
  has_check_out_photo: boolean;
}

export interface AttendanceRecord extends AttendanceCell {
  version: number;
  manual_checkout: boolean;
  captured_in_at: string | null;
  captured_out_at: string | null;
  check_in_latitude: string | null;
  check_in_longitude: string | null;
  check_in_address?: string | null;
  check_out_latitude?: string | null;
  check_out_longitude?: string | null;
  check_out_address?: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export type AdminAttendanceRecord = AttendanceRecord & { employee: AttendanceEmployee };
export type AttendancePage<T> = PaginatedResponse<T> & {
  from: number | null;
  to: number | null;
  path: string;
  first_page_url: string;
  last_page_url: string;
  prev_page_url: string | null;
  next_page_url: string | null;
  links: { url: string | null; label: string; active: boolean }[];
};

export type TodayAttendance = { calendar: {effective_working_day:boolean|null; holiday_name:string|null}; active_leave?: {start_date:string; end_date:string}|null; leave?: Category | null; date: string; attendance: AttendanceRecord | null };
export type AttendanceCalendar = { month: string; today: string; attendances: AttendanceRecord[] };
export type MonitoringEmployee = AttendanceEmployee & { leaves?: Record<string, Category>; attendances: AttendanceCell[] };

export interface DailyMonitoringSummary {
  date: string;
  checked_in: number;
  checked_out: number;
  population: number;
  required: number | null;
  percentage: number | null;
  voluntary: number;
  leave_counts: Record<Category, number>;
  effective_working_day: boolean | null;
  no_check_in: number;
  on_leave?: number;
  holiday?: string | null;
  awaiting_check_out: number;
}

export interface AttendanceMonitoring {
  today: string;
  summary: DailyMonitoringSummary[];
  employees: AttendancePage<MonitoringEmployee>;
}
