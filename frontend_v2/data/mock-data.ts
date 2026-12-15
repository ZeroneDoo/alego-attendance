import type {
  StatCardData,
  AttendanceDay,
  ActiveTarget,
  EmployeeActivity,
} from "@/lib/types";

export const statCards: StatCardData[] = [
  {
    id: "employees",
    title: "Total Employees",
    value: 128,
    subtitle: "+8 from last month",
    icon: "users",
    highlight: true,
  },
  {
    id: "present",
    title: "Present Today",
    value: 96,
    subtitle: "12 on leave",
    icon: "check-in",
  },
  {
    id: "targets",
    title: "Active Targets",
    value: 25,
    subtitle: "18 completed",
    icon: "target",
  },
  {
    id: "activities",
    title: "Completed Activities",
    value: 342,
    subtitle: "+23 this week",
    icon: "activity",
  },
];

export const attendanceData: AttendanceDay[] = [
  { day: "Mon", present: 78, late: 8, absent: 14 },
  { day: "Tue", present: 82, late: 6, absent: 12 },
  { day: "Wed", present: 75, late: 10, absent: 15 },
  { day: "Thu", present: 88, late: 5, absent: 7 },
  { day: "Fri", present: 80, late: 9, absent: 11 },
  { day: "Sat", present: 64, late: 12, absent: 24 },
  { day: "Sun", present: 70, late: 7, absent: 23 },
];

export const attendanceOverview = {
  present: 96,
  late: 14,
  absent: 18,
  percentage: 86,
};

export const activeTargets: ActiveTarget[] = [
  {
    id: "1",
    title: "Create 10 Instagram Posts",
    employee: "Andi Saputra",
    division: "Marketing",
    progress: 60,
    deadline: "November 30, 2026",
    status: "In Progress",
  },
  {
    id: "2",
    title: "Increase Monthly Sales",
    employee: "Siti Rahma",
    division: "Sales",
    progress: 80,
    deadline: "November 25, 2026",
    status: "In Progress",
  },
  {
    id: "3",
    title: "Complete Customer Research",
    employee: "Budi Santoso",
    division: "Research",
    progress: 100,
    deadline: "November 20, 2026",
    status: "Completed",
  },
];

export const recentActivities: EmployeeActivity[] = [
  {
    id: "1",
    name: "Andi Saputra",
    division: "Marketing",
    description: "Posted 3 new Instagram posts for the campaign.",
    relatedTarget: "Create 10 Instagram Posts",
    date: "Nov 5, 2026",
    status: "Completed",
    initials: "AS",
    color: "#087a50",
  },
  {
    id: "2",
    name: "Siti Rahma",
    division: "Sales",
    description: "Followed up with 12 new leads.",
    relatedTarget: "Increase Monthly Sales",
    date: "Nov 5, 2026",
    status: "In Progress",
    initials: "SR",
    color: "#63b99a",
  },
  {
    id: "3",
    name: "Budi Santoso",
    division: "Research",
    description: "Compiled customer survey responses.",
    relatedTarget: "Complete Customer Research",
    date: "Nov 4, 2026",
    status: "Completed",
    initials: "BS",
    color: "#16885e",
  },
  {
    id: "4",
    name: "Rina Kusuma",
    division: "Marketing",
    description: "Drafting the quarterly content calendar.",
    relatedTarget: "Marketing Analytics",
    date: "Nov 4, 2026",
    status: "Pending",
    initials: "RK",
    color: "#89938d",
  },
  {
    id: "5",
    name: "Dewi Lestari",
    division: "Finance",
    description: "Submitting monthly expense report.",
    relatedTarget: "Finance Audit",
    date: "Nov 3, 2026",
    status: "Overdue",
    initials: "DL",
    color: "#e5484d",
  },
];

export const targetProgress = {
  overall: 72,
  completed: 18,
  inProgress: 7,
  pending: 5,
};