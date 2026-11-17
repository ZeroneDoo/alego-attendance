"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Target,
  Calendar,
  Building2,
  BarChart3,
  FileText,
  Settings,
  HelpCircle,
  LogOut,
  X,
  ChevronDown,
  Network,
  Users,
  PieChart,
} from "lucide-react";

const menuGroup = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  {
    name: "Data Master",
    icon: Building2,
    children: [
      { name: "Daftar Divisi", href: "/divisions", icon: Network },
      { name: "Daftar Karyawan", href: "/employees", icon: Users },
    ],
  },
  { name: "Target & Tugas", href: "/targets", icon: Target },
  { name: "Attendance", href: "/attendance", icon: Calendar },
  {
    name: "Reporting",
    icon: FileText,
    children: [
      { name: "Laporan Kinerja", href: "/reports", icon: PieChart },
      { name: "Analitik Pemasaran", href: "/marketing-analytics", icon: BarChart3 },
    ],
  },
];

const generalGroup = [
  { name: "Settings", href: "/settings", icon: Settings },
  { name: "Help", href: "/help", icon: HelpCircle },
  { name: "Logout", href: "#", icon: LogOut },
];

function NavGroup({
  label,
  items,
  collapsed,
  onNavigate,
}: {
  label: string;
  items: any[];
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const [openSubMenus, setOpenSubMenus] = useState<{ [key: string]: boolean }>({});

  const toggleSubMenu = (name: string) => {
    if (collapsed) return;
    setOpenSubMenus((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <div>
      {!collapsed && (
        <p className="mb-3 px-4 text-[12px] font-normal uppercase tracking-[0.04em] text-[color:var(--sidebar-muted)]">
          {label}
        </p>
      )}
      <div className="flex flex-col gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const hasChildren = item.children && item.children.length > 0;

          const isChildActive = hasChildren
            ? item.children.some(
                (child: any) =>
                  pathname === child.href || pathname.startsWith(child.href)
              )
            : false;

          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href)) ||
            isChildActive;

          const isOpen = openSubMenus[item.name] || isChildActive;

          if (hasChildren) {
            return (
              <div key={item.name} className="flex flex-col">
                <button
                  onClick={() => toggleSubMenu(item.name)}
                  title={collapsed ? item.name : undefined}
                  className={`relative flex h-11 w-full items-center gap-[14px] px-4 text-[16px] rounded-xl transition-colors duration-200 text-left ${
                    collapsed ? "justify-center px-0" : ""
                  } ${
                    active
                      ? "font-semibold text-[color:var(--sidebar-green)]"
                      : "font-normal text-[color:var(--sidebar-muted)] hover:bg-[color:var(--sidebar-hover-bg)] hover:text-[color:var(--sidebar-text)]"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 h-7 w-[4px] rounded-r-md bg-[color:var(--sidebar-green)] z-20" />
                  )}
                  <Icon
                    className={`h-5 w-5 shrink-0 ${
                      active ? "text-[color:var(--sidebar-green)]" : ""
                    }`}
                    strokeWidth={2}
                  />
                  {!collapsed && <span className="truncate flex-1">{item.name}</span>}
                  {!collapsed && (
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  )}
                </button>

                {/* Sub-menu items tanpa titik hijau di sebelah kanan */}
                {!collapsed && isOpen && (
                  <div className="flex flex-col pl-4 pr-3 py-1 gap-1">
                    {item.children.map((child: any) => {
                      const ChildIcon = child.icon;
                      const childActive = pathname === child.href;
                      return (
                        <Link
                          key={child.name}
                          href={child.href}
                          onClick={onNavigate}
                          className={`flex h-9 items-center gap-2.5 rounded-xl px-3 text-[14px] transition-colors duration-150 ${
                            childActive
                              ? "font-medium text-[color:var(--sidebar-green)] bg-[color:var(--sidebar-hover-bg)]"
                              : "text-[color:var(--sidebar-muted)] hover:text-[color:var(--sidebar-text)] hover:bg-[color:var(--sidebar-hover-bg)]"
                          }`}
                        >
                          {ChildIcon && (
                            <ChildIcon
                              className={`h-4 w-4 shrink-0 ${
                                childActive ? "text-[color:var(--sidebar-green)]" : ""
                              }`}
                            />
                          )}
                          <span className="truncate">{child.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          // Menu biasa tanpa anak
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onNavigate}
              title={collapsed ? item.name : undefined}
              className={`relative flex h-11 items-center gap-[14px] px-4 text-[16px] rounded-xl transition-colors duration-200 ${
                collapsed ? "justify-center px-0" : ""
              } ${
                active
                  ? "font-semibold text-[color:var(--sidebar-green)]"
                  : "font-normal text-[color:var(--sidebar-muted)] hover:bg-[color:var(--sidebar-hover-bg)] hover:text-[color:var(--sidebar-text)]"
              }`}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-7 w-[4px] rounded-r-md bg-[color:var(--sidebar-green)] z-20" />
              )}
              <Icon
                className={`h-5 w-5 shrink-0 ${
                  active ? "text-[color:var(--sidebar-green)]" : ""
                }`}
                strokeWidth={2}
              />
              {!collapsed && <span className="truncate">{item.name}</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function Sidebar({
  collapsed,
  onClose,
}: {
  collapsed: boolean;
  onClose?: () => void;
}) {
  return (
    <>
      {onClose && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity duration-300 lg:hidden animate-in fade-in"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 h-full transition-all duration-300 ease-in-out lg:relative lg:translate-x-0 ${
          collapsed ? "w-[80px]" : "w-[240px]"
        }`}
      >
        <div
          className={`my-3 ml-3 flex h-[calc(100%-24px)] flex-col overflow-hidden rounded-[20px] bg-[color:var(--sidebar-bg)] shadow-2xl lg:shadow-none transition-all duration-300 ${
            collapsed ? "p-3" : "p-5"
          }`}
        >
          <div
            className={`flex items-center ${
              collapsed ? "justify-center" : "justify-between"
            }`}
          >
            {collapsed ? (
              <div className="flex h-10 w-10 items-center justify-center">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[color:var(--sidebar-green)] text-white">
                  <span className="h-3 w-3 rounded-full border-2 border-white" />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[color:var(--sidebar-green)] text-white">
                  <span className="h-3 w-3 rounded-full border-2 border-white" />
                </div>
                <span className="text-[22px] font-semibold text-[#111111]">
                  Donezo
                </span>
              </div>
            )}
            {!collapsed && onClose && (
              <button
                onClick={onClose}
                className="rounded-lg p-1 text-[color:var(--sidebar-muted)] hover:bg-black/5 lg:hidden"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-hidden pt-6">
            <NavGroup
              label="Menu"
              items={menuGroup}
              collapsed={collapsed}
              onNavigate={onClose}
            />
            <div className="mt-7">
              <NavGroup
                label="General"
                items={generalGroup}
                collapsed={collapsed}
                onNavigate={onClose}
              />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
