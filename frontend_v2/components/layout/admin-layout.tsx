"use client";

import { useEffect, useRef, useState } from "react";
import type { AuthUser } from "@/features/auth/data/types/auth.type";
import { captureOverlayOpener, openNavigationDrawer } from "@/components/ui/dialog";
import Sidebar from "./sidebar";
import Topbar from "./topbar";

export default function AdminLayout({ children, user }: { user: AuthUser; children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const desktop = matchMedia("(min-width: 64rem)");
    const close = () => drawer.current?.close();
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  return (
    <div onClickCapture={captureOverlayOpener} className="flex h-dvh overflow-hidden bg-background">
      <div className="hidden lg:block">
        <Sidebar role={user.role} onExpand={() => setCollapsed(false)} collapsed={collapsed} />
      </div>
      <dialog ref={drawer} data-slot="navigation-drawer" aria-label="Navigasi"
        onClick={event => { if (event.target === event.currentTarget) drawer.current?.close(); }}
        className="m-0 h-dvh max-h-none bg-card text-foreground backdrop:bg-slate-900/40">
        <Sidebar role={user.role} collapsed={false} onClose={() => drawer.current?.close()} />
      </dialog>
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar key={user.id} user={user}
          onToggleSidebar={event => openNavigationDrawer(drawer.current, event.currentTarget)}
          onCollapseSidebar={() => setCollapsed(value => !value)}
        />
        <main className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-panel lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
