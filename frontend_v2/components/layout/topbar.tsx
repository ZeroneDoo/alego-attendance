"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Menu, PanelLeft, LogOut } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import Brand from "./Brand";
import { useLogout } from "@/features/auth/presentation/hooks/useLogout";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import type { AuthUser } from "@/features/auth/data/types/auth.type";

export default function Topbar({
  user,
  onToggleSidebar,
  onCollapseSidebar,
}: {
  user: AuthUser & {can_change_password?:boolean};
  onToggleSidebar: React.MouseEventHandler<HTMLButtonElement>;
  onCollapseSidebar?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const { dropdown, press } = usePatterns();

  const profileRef = useRef<HTMLDivElement>(null);

  const router = useRouter();
  const logoutMutation = useLogout();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success("Berhasil logout!");

        router.replace("/login");
        router.refresh();
      },

      onError: () => {
        // Session NextAuth tetap sudah dihapus oleh finally
        toast.warning(
          "Anda sudah keluar, tetapi token server gagal dicabut."
        );

        router.replace("/login");
        router.refresh();
      },
    });
  };

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!profileRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card px-3 sm:px-6">
      <motion.button {...press} aria-label="Buka navigasi" onClick={onToggleSidebar} className="icon-control lg:hidden">
        <Menu size={18} />
      </motion.button>
      <motion.button {...press} aria-label="Ubah lebar navigasi" onClick={onCollapseSidebar} className="icon-control hidden lg:grid">
        <PanelLeft size={18} />
      </motion.button>
      <div className="lg:hidden"><Brand /></div>
      <div className="relative ml-auto min-w-0" ref={profileRef}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
        onKeyDown={event => {
          if (event.key === "Escape" && open) {
            setOpen(false);
            trigger.current?.focus();
          }
        }}>
        <button ref={trigger} aria-label={"Menu akun " + user.name} aria-expanded={open}
          onClick={event => { event.currentTarget.focus(); setOpen(prev => !prev); }}
          className="flex cursor-pointer items-center gap-2.5 rounded-control p-1.5 hover:bg-background aria-expanded:bg-background">
          <span className="grid size-8 place-items-center rounded-full bg-pale-green font-semibold text-primary-dark">
            {user.name.charAt(0).toUpperCase()}
          </span>
          <span className="hidden max-w-60 text-left sm:grid">
            <span className="truncate text-sm font-semibold">{user.name}</span>
            <span className="truncate text-xs text-muted">{user.email}</span>
          </span>
          <ChevronDown size={16} className={"text-muted transition-transform " + (open ? "rotate-180" : "")} />
        </button>
        <div inert={!open}>
          <AnimatePresence>
            {open && <motion.div {...dropdown} data-side="bottom"
              className="panel absolute right-0 top-full z-50 mt-2 max-h-[calc(100dvh-5rem)] w-72 max-w-[calc(100vw-2rem)] overflow-y-auto p-1.5 shadow-lg data-[side=bottom]:origin-top-right data-[side=top]:origin-bottom-right">
              <div className="mb-1 border-b border-border px-3 py-2 wrap-anywhere sm:hidden">
                <p className="font-medium">{user.name}</p>
                <p className="text-xs text-muted">{user.email}</p>
              </div>
              {user.can_change_password && <a href="/password" className="flex min-h-control items-center rounded-control px-3 text-sm font-medium hover:bg-background">Ganti kata sandi saya</a>}
              <button onClick={handleLogout} disabled={logoutMutation.isPending}
                className="flex min-h-control w-full cursor-pointer items-center gap-2.5 rounded-control px-3 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50">
                <LogOut size={16} />
                {logoutMutation.isPending ? "Keluar..." : "Keluar"}
              </button>
            </motion.div>}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
