"use client";

import { useState } from "react";
import type { AuthUser } from "@/features/auth/data/types/auth.type";
import Sidebar from "./sidebar";
import Topbar from "./topbar";

export default function AdminLayout({ children, user }: { user: AuthUser; children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-white">
      <div className="relative flex h-full w-full overflow-hidden rounded-none bg-white shadow-2xl shadow-[#151a17]/10">
        {/* Desktop sidebar */}
        <div className="hidden lg:block">
          <Sidebar role={user.role} onExpand={() => setCollapsed(false)} collapsed={collapsed} />
        </div>

        {/* Mobile drawer */}
        {mobileOpen && (
          <>
            <div
              className="fixed inset-0 z-40 bg-[#032b20]/50 lg:hidden animate-in fade-in duration-200"
              onClick={() => setMobileOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 z-50 lg:hidden">
              <Sidebar role={user.role} collapsed={false} onClose={() => setMobileOpen(false)} />
            </div>
          </>
        )}

        {/* Main area */}
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar
            user={user}
            onToggleSidebar={() => setMobileOpen((o) => !o)}
            onCollapseSidebar={() => setCollapsed((c) => !c)}
          />
          {/* Padding & Margin dibuat lebih kecil di mobile (px-3 py-3 mx-2 mb-2) */}
          <main className="flex-1 overflow-y-auto bg-[color:var(--sidebar-bg)] px-3 py-3 mx-2 mb-2 rounded-2xl sm:px-6 sm:py-4 sm:mx-3 sm:mb-3">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
