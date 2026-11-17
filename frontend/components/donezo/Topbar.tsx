"use client";

import { Search, Mail, Bell, Menu } from "lucide-react";

export default function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <div className="px-4 pt-4 sm:px-6 lg:px-8 lg:pt-8">
      <div className="flex items-center gap-4 rounded-3xl bg-white p-3 shadow-sm">
        <button
          onClick={onMenuClick}
          className="flex h-10 w-10 items-center justify-center rounded-full text-dz-ink transition hover:bg-dz-card lg:hidden"
          aria-label="Buka menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Search */}
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-dz-card px-4 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-dz-muted" />
          <input
            type="text"
            placeholder="Search task"
            className="min-w-0 flex-1 bg-transparent text-sm text-dz-ink placeholder:text-dz-muted focus:outline-none"
          />
          <span className="shrink-0 rounded-md border border-dz-muted/30 px-1.5 py-0.5 text-[11px] font-medium text-dz-muted">
            ⌘ F
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-dz-card bg-dz-card text-dz-ink transition hover:bg-dz-leaf/20 sm:flex"
            aria-label="Pesan"
          >
            <Mail className="h-[18px] w-[18px]" />
          </button>
          <button
            className="relative hidden h-10 w-10 items-center justify-center rounded-full border border-dz-card bg-dz-card text-dz-ink transition hover:bg-dz-leaf/20 sm:flex"
            aria-label="Notifikasi"
          >
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-dz-leaf ring-2 ring-white" />
          </button>

          <div className="hidden h-10 w-px bg-dz-card sm:block" />

          <div className="flex items-center gap-3">
            <img
              src="https://i.pravatar.cc/100?img=12"
              alt="Totok Michael"
              className="h-10 w-10 rounded-full object-cover"
            />
            <div className="hidden leading-tight md:block">
              <p className="text-sm font-bold text-dz-ink">Totok Michael</p>
              <p className="text-xs text-dz-muted">tmichael20@mail.com</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}