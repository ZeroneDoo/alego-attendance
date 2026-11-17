export type Division = {
  id: number;
  name: string;
  employeeCount: number;
  head: string;
};

export type Employee = {
  id: number;
  name: string;
  avatar: string;
  division: string;
  role: string;
  status: "Aktif" | "Cuti" | "Keluar";
  joinedAt: string;
  email: string;
};

export type ActivityStatus = "Completed" | "In Progress" | "Pending";

export type Activity = {
  id: number;
  employee: string;
  division: string;
  activity: string;
  target: string;
  date: string;
  status: ActivityStatus;
};

export type CheckIn = {
  id: number;
  employee: string;
  avatar: string;
  division: string;
  time: string;
  status: "Hadir" | "Terlambat" | "WFA";
};

export type AttendanceDay = {
  day: string;
  hadir: number;
  terlambat: number;
  tidakHadir: number;
};

export type TargetProgress = {
  name: string;
  selesai: number;
  berjalan: number;
  belum: number;
};

export type SummaryStats = {
  totalEmployees: number;
  presentToday: number;
  activeTargets: number;
  completedActivities: number;
};

export type Notification = {
  id: number;
  title: string;
  description: string;
  time: string;
  read: boolean;
};

export type DashboardTarget = {
  id: number;
  title: string;
  employee: string;
  division: string;
  deadline: string;
  progress: number;
  status: ActivityStatus | "Overdue";
};

export type ActivityFeedItem = {
  id: number;
  employee: string;
  division: string;
  action: string;
  target: string;
  time: string;
  status: ActivityStatus | "Overdue";
};

export type AttendanceOverview = {
  present: number;
  late: number;
  absent: number;
  notCheckedIn: number;
};

export type TargetProgressStats = {
  overall: number;
  completed: number;
  inProgress: number;
  pending: number;
};