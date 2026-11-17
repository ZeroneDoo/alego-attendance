import type {
  Activity,
  ActivityFeedItem,
  AttendanceDay,
  AttendanceOverview,
  CheckIn,
  DashboardTarget,
  Division,
  Employee,
  Notification,
  SummaryStats,
  TargetProgress,
  TargetProgressStats,
} from "@/types";

/** Derive initials from a full name, e.g. "Andi Pratama" -> "AP". */
export const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

/** A rotating set of soft background tones for avatars, consistent with the palette. */
const AVATAR_TONES = [
  "bg-accent/60 text-primary",
  "bg-tertiary/30 text-primary",
  "bg-secondary/25 text-secondary",
  "bg-accent/40 text-secondary",
  "bg-tertiary/40 text-primary",
];

export const avatarTone = (id: number) => AVATAR_TONES[id % AVATAR_TONES.length];

export const divisions: Division[] = [
  { id: 1, name: "Marketing", employeeCount: 12, head: "Dewi Lestari" },
  { id: 2, name: "Sales", employeeCount: 15, head: "Budi Santoso" },
  { id: 3, name: "Teknologi", employeeCount: 9, head: "Rina Wulandari" },
  { id: 4, name: "Keuangan", employeeCount: 6, head: "Agus Hermawan" },
  { id: 5, name: "HRD", employeeCount: 7, head: "Siti Rahayu" },
  { id: 6, name: "Operasional", employeeCount: 11, head: "Joko Prasetyo" },
];

export const employees: Employee[] = [
  { id: 1, name: "Andi Pratama", avatar: "AP", division: "Marketing", role: "Digital Marketer", status: "Aktif", joinedAt: "2023-02-10", email: "andi@worktrack.com" },
  { id: 2, name: "Budi Santoso", avatar: "BS", division: "Sales", role: "Sales Executive", status: "Aktif", joinedAt: "2022-06-01", email: "budi@worktrack.com" },
  { id: 3, name: "Citra Ayu", avatar: "CA", division: "Teknologi", role: "Frontend Dev", status: "Aktif", joinedAt: "2023-08-15", email: "citra@worktrack.com" },
  { id: 4, name: "Dewi Lestari", avatar: "DL", division: "Marketing", role: "Marketing Lead", status: "Aktif", joinedAt: "2021-11-22", email: "dewi@worktrack.com" },
  { id: 5, name: "Eko Nugroho", avatar: "EN", division: "Sales", role: "Sales Executive", status: "Cuti", joinedAt: "2020-04-19", email: "eko@worktrack.com" },
  { id: 6, name: "Fitri Handayani", avatar: "FH", division: "Keuangan", role: "Finance Staff", status: "Aktif", joinedAt: "2023-01-05", email: "fitri@worktrack.com" },
  { id: 7, name: "Gilang Ramadhan", avatar: "GR", division: "Teknologi", role: "Backend Dev", status: "Aktif", joinedAt: "2022-09-12", email: "gilang@worktrack.com" },
  { id: 8, name: "Hesti Purnama", avatar: "HP", division: "HRD", role: "HR Staff", status: "Aktif", joinedAt: "2023-05-30", email: "hesti@worktrack.com" },
  { id: 9, name: "Irfan Hakim", avatar: "IH", division: "Operasional", role: "Ops Staff", status: "Aktif", joinedAt: "2021-02-14", email: "irfan@worktrack.com" },
  { id: 10, name: "Joko Prasetyo", avatar: "JP", division: "Operasional", role: "Ops Lead", status: "Aktif", joinedAt: "2020-08-03", email: "joko@worktrack.com" },
  { id: 11, name: "Kartika Sari", avatar: "KS", division: "Sales", role: "Sales Executive", status: "Aktif", joinedAt: "2023-03-18", email: "kartika@worktrack.com" },
  { id: 12, name: "Lukman Hakim", avatar: "LH", division: "Keuangan", role: "Finance Lead", status: "Cuti", joinedAt: "2019-07-27", email: "lukman@worktrack.com" },
];

export const summaryStats: SummaryStats = {
  totalEmployees: 128,
  presentToday: 96,
  activeTargets: 34,
  completedActivities: 213,
};

export const attendanceWeek: AttendanceDay[] = [
  { day: "Sen", hadir: 110, terlambat: 8, tidakHadir: 10 },
  { day: "Sel", hadir: 118, terlambat: 5, tidakHadir: 5 },
  { day: "Rab", hadir: 115, terlambat: 7, tidakHadir: 6 },
  { day: "Kam", hadir: 120, terlambat: 4, tidakHadir: 4 },
  { day: "Jum", hadir: 108, terlambat: 9, tidakHadir: 11 },
  { day: "Sab", hadir: 60, terlambat: 3, tidakHadir: 8 },
  { day: "Min", hadir: 5, terlambat: 0, tidakHadir: 12 },
];

export const targetProgress: TargetProgress[] = [
  { name: "Marketing", selesai: 32, berjalan: 18, belum: 8 },
  { name: "Sales", selesai: 45, berjalan: 22, belum: 5 },
  { name: "Teknologi", selesai: 20, berjalan: 15, belum: 12 },
  { name: "Operasional", selesai: 26, berjalan: 12, belum: 6 },
];

export const recentActivities: Activity[] = [
  { id: 1, employee: "Andi Pratama", division: "Marketing", activity: "Copywriting landing page Q3", target: "Launch Campaign Q3", date: "05 Nov 2026", status: "Completed" },
  { id: 2, employee: "Budi Santoso", division: "Sales", activity: "Follow-up client PT Maju", target: "Penjualan Kuartal", date: "05 Nov 2026", status: "In Progress" },
  { id: 3, employee: "Citra Ayu", division: "Teknologi", activity: "Implementasi modul absensi", target: "Sprint #12", date: "04 Nov 2026", status: "In Progress" },
  { id: 4, employee: "Dewi Lestari", division: "Marketing", activity: "Analisa kompetitor", target: "Riset Pasar", date: "04 Nov 2026", status: "Completed" },
  { id: 5, employee: "Fitri Handayani", division: "Keuangan", activity: "Rekonsiliasi kas November", target: "Laporan Keuangan", date: "03 Nov 2026", status: "Pending" },
  { id: 6, employee: "Irfan Hakim", division: "Operasional", activity: "Pengecekan inventaris", target: "Audit Bulanan", date: "03 Nov 2026", status: "Pending" },
];

export const recentCheckIns: CheckIn[] = [
  { id: 1, employee: "Budi Santoso", avatar: "BS", division: "Sales", time: "07:42", status: "Hadir" },
  { id: 2, employee: "Citra Ayu", avatar: "CA", division: "Teknologi", time: "07:55", status: "Hadir" },
  { id: 3, employee: "Andi Pratama", avatar: "AP", division: "Marketing", time: "08:10", status: "Terlambat" },
  { id: 4, employee: "Fitri Handayani", avatar: "FH", division: "Keuangan", time: "07:38", status: "Hadir" },
  { id: 5, employee: "Gilang Ramadhan", avatar: "GR", division: "Teknologi", time: "08:05", status: "WFA" },
  { id: 6, employee: "Hesti Purnama", avatar: "HP", division: "HRD", time: "07:49", status: "Hadir" },
];

export const notifications: Notification[] = [
  { id: 1, title: "Cuti baru diajukan", description: "Eko Nugroho mengajukan cuti 3 hari.", time: "10 menit lalu", read: false },
  { id: 2, title: "Target mendekati deadline", description: "Target 'Launch Campaign Q3' selesai besok.", time: "1 jam lalu", read: false },
  { id: 3, title: "Karyawan baru bergabung", description: "Kartika Sari bergabung dengan divisi Sales.", time: "3 jam lalu", read: false },
  { id: 4, title: "Laporan bulanan tersedia", description: "Laporan kehadiran Oktober telah dibuat.", time: "Kemarin", read: true },
  { id: 5, title: "Penggajian diproses", description: "Penggajian karyawan periode Oktober selesai.", time: "2 hari lalu", read: true },
];

export const adminProfile = {
  name: "Administrator",
  role: "Super Admin",
  initials: "AD",
};

export const activeTargets: DashboardTarget[] = [
  { id: 1, title: "Create 10 Instagram Posts", employee: "Andi Pratama", division: "Marketing", deadline: "November 30, 2026", progress: 60, status: "In Progress" },
  { id: 2, title: "Increase Monthly Sales", employee: "Siti Rahma", division: "Sales", deadline: "November 25, 2026", progress: 80, status: "In Progress" },
  { id: 3, title: "Complete Customer Research", employee: "Budi Santoso", division: "Research", deadline: "November 20, 2026", progress: 100, status: "Completed" },
  { id: 4, title: "Website SEO Optimization", employee: "Citra Ayu", division: "IT Development", deadline: "December 2, 2026", progress: 35, status: "Pending" },
  { id: 5, title: "Q4 Financial Report", employee: "Fitri Handayani", division: "Finance", deadline: "November 28, 2026", progress: 50, status: "In Progress" },
];

export const activityFeed: ActivityFeedItem[] = [
  { id: 1, employee: "Andi Pratama", division: "Marketing", action: "checked in", target: "Create 10 Instagram Posts", time: "2 minutes ago", status: "Completed" },
  { id: 2, employee: "Budi Santoso", division: "Sales", action: "submitted a report", target: "Monthly Sales Report", time: "35 minutes ago", status: "Completed" },
  { id: 3, employee: "Admin", division: "HRD", action: "created a new target", target: "Increase Monthly Sales", time: "1 hour ago", status: "In Progress" },
  { id: 4, employee: "Citra Ayu", division: "IT Development", action: "checked out", target: "Website SEO Optimization", time: "2 hours ago", status: "In Progress" },
  { id: 5, employee: "Dewi Lestari", division: "Marketing", action: "was assigned a target", target: "Q4 Campaign Strategy", time: "3 hours ago", status: "Pending" },
  { id: 6, employee: "Gilang Ramadhan", division: "IT Development", action: "submitted a report", target: "Sprint #12", time: "5 hours ago", status: "Overdue" },
];

export const attendanceOverview: AttendanceOverview = {
  present: 38,
  late: 6,
  absent: 4,
  notCheckedIn: 2,
};

export const targetProgressStats: TargetProgressStats = {
  overall: 72,
  completed: 18,
  inProgress: 7,
  pending: 5,
};