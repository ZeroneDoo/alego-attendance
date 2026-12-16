"use client";

import Brand from "@/components/layout/Brand";
import { useState } from "react";
import { pageAccess } from "@/lib/navigation";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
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
    name: "Data Master",
    icon: Building2,
    children: [
      { name: "Daftar Divisi", href: "/divisions", icon: Network },
      { name: "Daftar Karyawan", href: "/employees", icon: Users },
    ],
  },
  { name: "Target & Tugas", href: "/targets", icon: Target },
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

  const toggleSubMenu = (name: string) => {
    if (collapsed) onExpand?.();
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
          const hasChildren = "children" in item;

          const isChildActive = hasChildren
            ? item.children.some(
                (child: MenuLink) =>
                  pathname === child.href || pathname.startsWith(child.href)
              )
            : false;

          const active =
            (!hasChildren && pathname === item.href) ||
            (!hasChildren && item.href !== "/dashboard" && pathname.startsWith(item.href)) ||
            isChildActive;

          const isOpen = openSubMenus[item.name] || isChildActive;

          if (hasChildren) {
            return (
              <div key={item.name} className="flex flex-col">
                <button
                  aria-expanded={!collapsed && Boolean(isOpen)}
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
                    {item.children.map((child: MenuLink) => {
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

          if (pageAccess(item.href, role) === "pending") {
            return (
              <button key={item.href} disabled title={item.name + " — Dalam pengembangan"}
                aria-label={item.name + ", dalam pengembangan"}
                className={`flex h-11 w-full cursor-not-allowed items-center gap-[14px] rounded-xl text-left text-[16px] text-[color:var(--sidebar-muted)] ${collapsed ? "justify-center px-0" : "px-4"}`}>
                <Icon className="h-5 w-5 shrink-0" strokeWidth={2} />
                {!collapsed && <span className="truncate">{item.name}</span>}
              </button>
            );
          }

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
    { label: "Reporting", items: reporting },
    { label: "General", items: general },
  ].map(group => ({
    ...group,
    items: group.items.filter(item => "children" in item
      ? item.children.every(child => pageAccess(child.href, role) === "available")
      : pageAccess(item.href, role) !== "denied"),
  })).filter(group => group.items.length);
  const hasPending = groups.some(group => group.items.some(item =>
    !("children" in item) && pageAccess(item.href, role) === "pending"));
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
            <Brand collapsed={collapsed} />
            {!collapsed && onClose && (
              <button
                aria-label="Tutup navigasi" onClick={onClose}
                className="rounded-lg p-1 text-[color:var(--sidebar-muted)] hover:bg-black/5 lg:hidden"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-hidden pt-6">
            {groups.map(({ label, items }, index) => (
              <div key={label} className={index ? "mt-7" : undefined}>
                <NavGroup label={label} items={items} role={role} collapsed={collapsed}
                  onExpand={onExpand} onNavigate={onClose} />
              </div>
            ))}
            {!collapsed && hasPending && <p className="mt-5 px-4 text-xs text-[#66716b]">Menu nonaktif masih dalam pengembangan.</p>}

          </div>
        </div>
      </aside>
    </>
  );
}
