"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { navEntries } from "@/components/layout/nav-items";
import type { NavGroup, NavEntry, NavItem } from "@/components/layout/nav-items";

function isGroup(entry: NavEntry): entry is NavGroup {
  return "items" in entry;
}

function Logo({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="flex h-16 items-center gap-2.5 px-5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/40 text-primary">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
          <path d="M12 2 3.5 6.5V11c0 5 3.6 9.6 8.5 11 4.9-1.4 8.5-6 8.5-11V6.5L12 2Zm0 2.2 6.5 3.3v3c0 4.2-3 8-6.5 9.1V4.2Z" />
        </svg>
      </div>
      {!collapsed && (
        <span className="text-lg font-bold tracking-tight text-slate-900">WorkTrack</span>
      )}
    </div>
  );
}

function NavItemLink({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = pathname === item.href;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        collapsed && "justify-center px-0",
        active
          ? "bg-primary text-white shadow-[0_4px_12px_rgba(6,75,53,0.4)]"
          : "text-slate-600 hover:bg-accent-soft hover:text-primary"
      )}
    >
      <item.icon className="h-5 w-5 shrink-0" />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );
}

function NavGroupAccordion({
  group,
  collapsed,
  onNavigate,
}: {
  group: NavGroup;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const groupActive = group.items.some((i) => pathname === i.href);
  const [open, setOpen] = useState(groupActive);

  if (collapsed) {
    return (
      <div className="px-2">
        <div className="mb-1 flex items-center justify-center rounded-lg px-3 py-2 text-slate-600">
          <group.icon className="h-5 w-5 shrink-0" />
        </div>
      </div>
    );
  }

  return (
    <div className="px-2">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cn(
          "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          groupActive
            ? "text-primary"
            : "text-slate-600 hover:bg-accent-soft hover:text-primary"
        )}
      >
        <span className="flex items-center gap-3">
          <group.icon className="h-5 w-5 shrink-0" />
          <span className="truncate">{group.label}</span>
        </span>
        <ChevronDown
          className={cn("h-4 w-4 shrink-0 text-slate-400 transition-transform", open && "rotate-180")}
        />
      </button>
      <div
        className={cn(
          "overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out",
          open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="ml-4 border-l border-slate-200 pl-2">
          {group.items.map((item) => (
            <NavItemLink
              key={item.href}
              item={item}
              collapsed={false}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({
  collapsed,
  mobileOpen,
  onClose,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  onClose: () => void;
}) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-slate-200 bg-white transition-all lg:flex",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        <Logo collapsed={collapsed} />
        <nav className="flex-1 space-y-1 overflow-y-auto py-2">
          {navEntries.map((entry) =>
            isGroup(entry) ? (
              <NavGroupAccordion
                key={entry.label}
                group={entry}
                collapsed={collapsed}
              />
            ) : (
              <div className="px-2" key={entry.href}>
                <NavItemLink item={entry} collapsed={collapsed} />
              </div>
            )
          )}
        </nav>
        <div className="px-3 py-4">
          <div className="rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-400">
            {collapsed ? "v1.0" : "WorkTrack v1.0 · © 2026"}
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 animate-fade-in bg-slate-900/50"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 flex w-64 animate-slide-in-left flex-col border-r border-slate-200 bg-white">
            <div className="flex items-center justify-between pr-3">
              <Logo collapsed={false} />
              <button
                onClick={onClose}
                aria-label="Tutup menu"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto py-2">
              {navEntries.map((entry) =>
                isGroup(entry) ? (
                  <NavGroupAccordion key={entry.label} group={entry} collapsed={false} onNavigate={onClose} />
                ) : (
                  <div className="px-2" key={entry.href}>
                    <NavItemLink item={entry} collapsed={false} onNavigate={onClose} />
                  </div>
                )
              )}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}