"use client";

import { useState, useRef, useEffect } from "react";
import {
  Search, Mail, Bell, ChevronDown,
  Menu,
  PanelLeft,

  LogOut
} from "lucide-react";
import { useLogout } from "@/features/auth/presentation/hooks/useLogout";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import type { AuthUser } from "@/features/auth/data/types/auth.type";

export default function Topbar({
  user,
  onToggleSidebar,
  onCollapseSidebar,
}: {
  user: AuthUser;
  onToggleSidebar: () => void;
  onCollapseSidebar?: () => void;
}) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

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

  const toggle = (key: string) =>
    setOpenDropdown((prev) => (prev === key ? null : key));

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        (openDropdown === "profile" && profileRef.current && !profileRef.current.contains(target))
      ) {
        setOpenDropdown(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openDropdown]);

  return (
    <header className="rounded-[15px] px-3 m-3 flex h-16 shrink-0 items-center gap-4 bg-[color:var(--sidebar-bg)]">
      <button
        aria-label="Buka navigasi" onClick={onToggleSidebar}
        className="rounded-lg p-2 text-[#66716b] hover:bg-[#f9f9f9] bg-white lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>
      <button
        aria-label="Ubah lebar navigasi" onClick={onCollapseSidebar}
        className="hidden rounded-lg p-2 text-[#66716b] hover:bg-[#f9f9f9] lg:block bg-white"
      >
        <PanelLeft className="h-5 w-5" />
      </button>

      <div className="hidden h-10 flex-1 items-center gap-2 rounded-xl bg-white px-3.5 md:flex md:max-w-md">
        <Search className="h-4 w-4 text-[#89938d]" />
        <input disabled aria-label="Pencarian belum tersedia" placeholder="Pencarian belum tersedia"
          className="min-w-0 flex-1 cursor-not-allowed bg-transparent text-sm placeholder:text-[#66716b]" />
      </div>
      <div className="ml-auto flex min-w-0 items-center gap-2">
        <button disabled aria-label="Pesan belum tersedia" title="Pesan belum tersedia" className="cursor-not-allowed rounded-xl bg-white p-2 text-[#89938d]">
          <Mail className="h-5 w-5" />
        </button>
        <button disabled aria-label="Notifikasi belum tersedia" title="Notifikasi belum tersedia" className="cursor-not-allowed rounded-xl bg-white p-2 text-[#89938d]">
          <Bell className="h-5 w-5" />
        </button>
        <div className="relative" ref={profileRef}>
          <button
            aria-label={"Menu akun " + user.name} aria-expanded={openDropdown === "profile"} onClick={() => toggle("profile")}
            className="ml-1 flex cursor-pointer items-center gap-2.5 rounded-xl p-1.5 hover:bg-[#f7faf8]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#087a50] to-[#63b99a] text-sm font-semibold text-white">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="hidden max-w-60 text-left lg:block [&>p]:truncate">
              <p className="text-sm font-semibold text-[#151a17]">{user.name}</p>
              <p className="text-xs text-[#89938d]">{user.email}</p>
            </div>
            <ChevronDown className="hidden h-4 w-4 text-[#89938d] lg:block" />
          </button>
          {openDropdown === "profile" && (
            <Dropdown>
              <div className="border-b border-border px-4 py-3 text-sm wrap-anywhere lg:hidden">{user.name}<br />{user.email}</div>
              <button
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
                className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[#e5484d] hover:bg-[#fef2f2] transition-colors">
                <LogOut className="h-4 w-4 text-[#e5484d]" />
                {logoutMutation.isPending
                  ? "Keluar..."
                  : "Keluar"}
              </button>
            </Dropdown>
          )}
        </div>
      </div>
    </header>
  );
}

function Dropdown({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed left-4 right-4 top-20 z-50 overflow-hidden rounded-2xl border border-[#e8ece9] bg-white shadow-xl shadow-[#151a17]/15 sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-72 sm:max-w-xs transition-all duration-200 ease-out transform origin-top">
      {children}
    </div>
  );
}
