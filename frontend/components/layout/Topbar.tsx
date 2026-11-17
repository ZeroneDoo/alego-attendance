"use client";

import { useMemo, useState } from "react";
import { Menu, Search } from "lucide-react";
import { employees } from "@/data/mock-data";
import { avatarTone, initials } from "@/data/mock-data";
import { cn } from "@/lib/utils";
import NotificationDropdown from "@/components/layout/NotificationDropdown";
import ProfileDropdown from "@/components/layout/ProfileDropdown";

export default function Topbar({
  onMenuClick,
}: {
  onMenuClick: () => void;
}) {
  const [query, setQuery] = useState("");
  const [focus, setFocus] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return employees
      .filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.division.toLowerCase().includes(q) ||
          e.role.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [query]);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur sm:px-6">
      <button
        onClick={onMenuClick}
        aria-label="Buka menu"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Search */}
      <div className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setTimeout(() => setFocus(false), 150)}
          placeholder="Cari karyawan, divisi, aktivitas…"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-secondary focus:bg-white focus:outline-none"
        />
        {focus && results.length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-1.5 origin-top animate-dropdown-in overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
            {results.map((e) => (
              <button
                key={e.id}
                onMouseDown={(ev) => ev.preventDefault()}
                className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-slate-50"
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                    avatarTone(e.id)
                  )}
                >
                  {initials(e.name)}
                </span>
                <span>
                  <span className="block text-sm font-medium text-slate-800">
                    {e.name}
                  </span>
                  <span className="block text-xs text-slate-400">
                    {e.role} · {e.division}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <NotificationDropdown />
        <ProfileDropdown />
      </div>
    </header>
  );
}