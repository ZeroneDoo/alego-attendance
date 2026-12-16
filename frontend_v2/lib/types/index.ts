export type ActivityStatus = "Completed" | "In Progress" | "Pending" | "Overdue";

export type TargetStatus = "In Progress" | "Completed" | "Pending";

export interface StatCardData {
  id: string;
  title: string;
  value: number | string;
  subtitle: string;
  icon: "division" | "users" | "check-in" | "target" | "activity";
  highlight?: boolean;
}

export interface AttendanceDay {
  day: string;
  present: number;
  late: number;
  absent: number;
}

export interface ActiveTarget {
  id: string;
  title: string;
  employee: string;
  division: string;
  progress: number;
  deadline: string;
  status: TargetStatus;
}

export interface EmployeeActivity {
  id: string;
  name: string;
  division: string;
  description: string;
  relatedTarget: string;
  date: string;
  status: ActivityStatus;
  initials: string;
  color: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}
