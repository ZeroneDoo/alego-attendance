"use client";

import { useState } from "react";
import {
  LayoutDashboard,
  ListChecks,
  CalendarDays,
  BarChart3,
  Users,
  Settings,
  HelpCircle,
  LogOut,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

type MenuKey =
  | "Dashboard"
  | "Tasks"
  | "Calendar"
  | "Analytics"
  | "Team"
  | "Settings"
  | "Help"
  | "Logout";

export default function Sidebar({
  mobileOpen,
  onClose,
}: {
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const [active, setActive] = useState<MenuKey>("Dashboard");

  const menuItems: { key: MenuKey; label: string; icon: typeof LayoutDashboard; badge?: string }[] = [
    { key: "Dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "Tasks", label: "Tasks", icon: ListChecks, badge: "12+" },
    { key: "Calendar", label: "Calendar", icon: CalendarDays },
    { key: "Analytics", label: "Analytics", icon: BarChart3 },
    { key: "Team", label: "Team", icon: Users },
  ];

  const generalItems: { key: MenuKey; label: string; icon: typeof Settings }[] = [
    { key: "Settings", label: "Settings", icon: Settings },
    { key: "Help", label: "Help", icon: HelpCircle },
    { key: "Logout", label: "Logout", icon: LogOut },
  ];

  const nav = (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-2 pt-1">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-dz-green text-white">
          <LayoutDashboard className="h-5 w-5" />
        </div>
        <span className="text-2xl font-extrabold tracking-tight text-dz-ink">Donezo</span>
        <button
          onClick={onClose}
          className="ml-auto flex h-8 w-8 items-center justify-center rounded-full text-dz-muted transition hover:bg-dz-card lg:hidden"
          aria-label="Tutup menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="mt-8 flex-1 space-y-6">
        <div>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-dz-muted">
            Menu
          </p>
          <ul className="mt-2 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.key;
              return (
                <li key={item.key}>
                  <button
                    onClick={() => setActive(item.key)}
                    className={cn(
                      "relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                      isActive
                        ? "font-bold text-dz-green"
                        : "font-medium text-dz-muted hover:bg-dz-card hover:text-dz-ink"
                    )}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-dz-green" />
                    )}
                    <Icon className={cn("h-[18px] w-[18px]", isActive && "text-dz-green")} />
                    {item.label}
                    {item.badge && (
                      <span className="ml-auto rounded-full bg-dz-deep px-2 py-0.5 text-[11px] font-bold text-white">
                        {item.badge}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-dz-muted">
            General
          </p>
          <ul className="mt-2 space-y-1">
            {generalItems.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.key;
              return (
                <li key={item.key}>
                  <button
                    onClick={() => setActive(item.key)}
                    className={cn(
                      "relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                      isActive
                        ? "font-bold text-dz-green"
                        : "font-medium text-dz-muted hover:bg-dz-card hover:text-dz-ink"
                    )}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-dz-green" />
                    )}
                    <Icon className={cn("h-[18px] w-[18px]", isActive && "text-dz-green")} />
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Promo card */}
      <div className="relative mt-6 overflow-hidden rounded-2xl bg-gradient-to-br from-dz-forest to-dz-deep p-5 text-white">
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
          viewBox="0 0 200 120"
          preserveAspectRatio="none"
        >
          <path d="M0 70 Q50 40 100 70 T200 70 V120 H0 Z" fill="#ffffff" opacity="0.08" />
          <path d="M0 85 Q50 55 100 85 T200 85 V120 H0 Z" fill="#ffffff" opacity="0.06" />
        </svg>
        <div className="relative">
          <h4 className="text-sm font-bold leading-snug">Download our Mobile App</h4>
          <p className="mt-1 text-xs text-white/70">Get easy in another way</p>
          <button className="mt-4 rounded-full bg-dz-green px-4 py-2 text-xs font-semibold text-white transition hover:bg-white hover:text-dz-deep">
            Download
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] bg-white p-5 lg:block">
        {nav}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={onClose} />
          <aside className="absolute inset-y-0 left-0 w-[280px] bg-white p-5 shadow-2xl animate-slide-in-left">
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}