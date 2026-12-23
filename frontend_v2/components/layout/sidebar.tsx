"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import Brand from "@/components/layout/Brand";
import { useState } from "react";
import { pageAccess } from "@/lib/navigation";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Activity, Gauge, HeartPulse, TriangleAlert, ScrollText,
  Calendar, FileText, Target, PieChart, Settings,
  Building2,
  X,
  ChevronDown,
  Network,
  Users,
  type LucideIcon,
} from "lucide-react";

const menuGroup: MenuItem[] = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  {
    name: "Monitoring", icon: Activity,
    children: [
      { name: "Analitik Trafik", href: "/monitoring/traffic", icon: Activity },
      { name: "Performa API", href: "/monitoring/performance", icon: Gauge },
      { name: "Kesehatan Sistem", href: "/monitoring/health", icon: HeartPulse },
      { name: "Error & Anomali", href: "/monitoring/anomalies", icon: TriangleAlert },
    ],
  },
  { name: "Audit Trail", href: "/audit-trail", icon: ScrollText },
  {
    name: "Master Data",
    icon: Building2,
    children: [
      { name: "Daftar Divisi", href: "/divisions", icon: Network },
      { name: "Daftar Karyawan", href: "/employees", icon: Users },
      { name: "Pelanggan", href: "/customers", icon: Building2 },
      { name: "Kategori Pelanggan", href: "/customer-categories", icon: Network },
      { name: "Kategori Target", href: "/target-categories", icon: Target },
    ],
  },
  { name: "Absensi", href: "/attendance", icon: Calendar },
  { name: "Laporan Harian", href: "/daily-reports", icon: FileText },
];

const reporting: MenuLink[] = [{ name: "Laporan Kinerja", href: "/reports", icon: PieChart }];
const general: MenuLink[] = [{ name: "Settings", href: "/settings", icon: Settings }];

type MenuLink = { name: string; href: string; icon: LucideIcon };
type MenuItem = MenuLink | { name: string; icon: LucideIcon; children: MenuLink[] };

function NavGroup({
  role,
  label,
  items,
  collapsed,
  onExpand,
  onNavigate,
}: {
  role: string;
  label: string;
  items: MenuItem[];
  collapsed: boolean;
  onExpand?: () => void;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const [openSubMenus, setOpenSubMenus] = useState<{ [key: string]: boolean }>({});

  const { collapse } = usePatterns();
  const compact = collapsed ? " justify-center px-0" : "";

  return (
    <div>
      {!collapsed && <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted">{label}</p>}
      <div className="flex flex-col gap-1">
        {items.map(item => {
          const Icon = item.icon;
          if ("children" in item) {
            const active = item.children.some(child => pathname.startsWith(child.href));
            const open = !collapsed && (openSubMenus[item.name] ?? active);
            return <div key={item.name}>
              <button
                aria-expanded={open}
                aria-label={item.name}
                title={collapsed ? item.name : undefined}
                onClick={() => {
                  if (collapsed) onExpand?.();
                  setOpenSubMenus(prev => ({ ...prev, [item.name]: !open }));
                }}
                data-active={active && !open}
                className={"nav-item cursor-pointer" + compact}
              >
                <Icon size={18} />
                {!collapsed && <>
                  <span className="flex-1 truncate">{item.name}</span>
                  <ChevronDown size={16} className={"transition-transform " + (open ? "rotate-180" : "")} />
                </>}
              </button>
              <div inert={!open}>
                <AnimatePresence initial={false}>
                  {open && <motion.div {...collapse} className="overflow-hidden">
                    <div className="ml-5 space-y-1 border-l border-border py-1 pl-2">
                      {item.children.map(child => {
                        const ChildIcon = child.icon;
                        return <Link key={child.href} href={child.href} onClick={onNavigate}
                          aria-current={pathname === child.href ? "page" : undefined}
                          data-active={pathname === child.href} className="nav-item h-9 gap-2 text-label">
                          <ChildIcon size={18} />
                          {child.name}
                        </Link>;
                      })}
                    </div>
                  </motion.div>}
                </AnimatePresence>
              </div>
            </div>;
          }

          const content = <><Icon size={18} />{!collapsed && <span className="truncate">{item.name}</span>}</>;
          if (pageAccess(item.href, role) === "pending") {
            return <button key={item.href} disabled title={item.name + " — Dalam pengembangan"}
              aria-label={item.name + ", dalam pengembangan"} className={"nav-item" + compact}>{content}</button>;
          }
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return <Link key={item.href} href={item.href} onClick={onNavigate}
            aria-current={active ? "page" : undefined} aria-label={item.name}
            title={collapsed ? item.name : undefined} data-active={active}
            className={"nav-item" + compact}>{content}</Link>;
        })}
      </div>
    </div>
  );
}

export default function Sidebar({
  role,
  collapsed,
  onClose,
  onExpand,
}: {
  onExpand?: () => void;
  role: string;
  collapsed: boolean;
  onClose?: () => void;
}) {
  const groups = [
    { label: "Menu", items: menuGroup },
    { label: "CRM", items: [
      { name: "Target", href: "/crm/targets", icon: Target },
    ] as MenuItem[] },
    { label: "Reporting", items: reporting },
    { label: "General", items: general },
  ].map(group => ({
    ...group,
    items: group.items.map(item => "children" in item
      ? { ...item, children: item.children.filter(child => pageAccess(child.href, role) === "available") }
      : item).filter(item => "children" in item
      ? item.children.length > 0
      : pageAccess(item.href, role) !== "denied"),
  })).filter(group => group.items.length);
  const hasPending = groups.some(group => group.items.some(item =>
    !("children" in item) && pageAccess(item.href, role) === "pending"));
  return (
      <aside
        className={`flex h-full flex-col border-r border-border bg-card transition-[width] duration-250 ease-alego ${
          collapsed ? "w-[80px]" : "w-[240px]"
        }`}
      >
        <div
          className={`flex h-full flex-col overflow-hidden ${
            collapsed ? "px-2" : "px-3"
          }`}
        >
          <div
            className={`flex h-16 shrink-0 items-center px-2 ${
              collapsed ? "justify-center" : "justify-between"
            }`}
          >
            <Brand collapsed={collapsed} />
            {!collapsed && onClose && (
              <button
                aria-label="Tutup navigasi" onClick={onClose}
                className="rounded-lg p-1 text-muted hover:bg-black/5 lg:hidden"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-hidden pt-4">
            {groups.map(({ label, items }, index) => (
              <div key={label} className={index ? "mt-6" : undefined}>
                <NavGroup label={label} items={items} role={role} collapsed={collapsed}
                  onExpand={onExpand} onNavigate={onClose} />
              </div>
            ))}
            {!collapsed && hasPending && <p className="mt-5 px-3 pb-4 text-xs leading-5 text-muted">Menu nonaktif masih dalam pengembangan.</p>}

          </div>
        </div>
      </aside>
  );
}
