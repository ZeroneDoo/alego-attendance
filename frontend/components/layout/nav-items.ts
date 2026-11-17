import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  CalendarCheck,
  ClipboardList,
  FileBarChart2,
  LayoutDashboard,
  ListChecks,
  Settings,
  Target,
  Users,
  Building2,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export type NavGroup = {
  label: string;
  icon: LucideIcon;
  items: NavItem[];
};

export type NavEntry = NavItem | NavGroup;

export const navEntries: NavEntry[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  {
    label: "Manajemen Data",
    icon: Building2,
    items: [
      { label: "Divisi", href: "/divisions", icon: Building2 },
      { label: "Karyawan", href: "/employees", icon: Users },
    ],
  },
  {
    label: "Operasional",
    icon: CalendarCheck,
    items: [
      { label: "Absensi", href: "/attendances", icon: CalendarCheck },
      { label: "Target", href: "/targets", icon: Target },
      { label: "Activity", href: "/activities", icon: ClipboardList },
    ],
  },
  {
    label: "Laporan",
    icon: FileBarChart2,
    items: [
      { label: "Laporan Karyawan", href: "/reports/employees", icon: BarChart3 },
      { label: "Analisis Marketing", href: "/reports/analytics", icon: ListChecks },
    ],
  },
  { label: "Pengaturan", href: "/settings", icon: Settings },
];