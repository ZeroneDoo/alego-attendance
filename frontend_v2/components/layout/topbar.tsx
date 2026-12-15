"use client";

import { useState, useRef, useEffect } from "react";
import {
  Search,
  Bell,
  Mail,
  ChevronDown,
  Menu,
  PanelLeft,
  User,
  Settings,
  LogOut
} from "lucide-react";
import { useLogout } from "@/features/auth/presentation/hooks/useLogout";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const notifications = [
  { id: 1, text: "Andi Saputra completed a target", time: "2m ago" },
  { id: 2, text: "3 new employees joined Marketing", time: "1h ago" },
  { id: 3, text: "Attendance report is ready", time: "3h ago" },
];

const messages = [
  { id: 1, name: "Rina Kusuma", text: "Can you review the content calendar?", time: "1h ago" },
  { id: 2, name: "Budi Santoso", text: "Research report uploaded", time: "2h ago" },
];

export default function Topbar({
  onToggleSidebar,
  onCollapseSidebar,
}: {
  onToggleSidebar: () => void;
  onCollapseSidebar?: () => void;
}) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const mailRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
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
        (openDropdown === "mail" && mailRef.current && !mailRef.current.contains(target)) ||
        (openDropdown === "notif" && notifRef.current && !notifRef.current.contains(target)) ||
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
        onClick={onToggleSidebar}
        className="rounded-lg p-2 text-[#66716b] hover:bg-[#f9f9f9] bg-white lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>
      <button
        onClick={onCollapseSidebar}
        className="hidden rounded-lg p-2 text-[#66716b] hover:bg-[#f9f9f9] lg:block bg-white"
      >
        <PanelLeft className="h-5 w-5" />
      </button>

      <div className="hidden h-10 flex-1 items-center gap-2 rounded-xl bg-white px-3.5 md:flex md:max-w-md">
        <Search className="h-4 w-4 text-[#89938d]" />
        <input
          placeholder="Search employees, targets..."
          className="h-full flex-1 bg-transparent text-sm text-[#151a17] placeholder:text-[#89938d] focus:outline-none"
        />
        <kbd className="rounded-md border border-[#e8ece9] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#89938d]">
          ⌘K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Mail Dropdown */}
        <div className="relative" ref={mailRef}>
          <button
            onClick={() => toggle("mail")}
            className="relative rounded-xl p-2 text-[#66716b] hover:bg-[#f9f9f9] bg-white"
          >
            <Mail className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#e5484d]" />
          </button>
          {openDropdown === "mail" && (
            <Dropdown>
              {messages.map((m) => (
                <div key={m.id} className="flex gap-3 px-4 py-3 hover:bg-[#f7faf8]">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#dcefe6] text-xs font-semibold text-[#087a50]">
                    {m.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#151a17]">{m.name}</p>
                    <p className="text-xs text-[#89938d]">{m.text}</p>
                  </div>
                  <span className="ml-auto text-[10px] text-[#89938d]">{m.time}</span>
                </div>
              ))}
            </Dropdown>
          )}
        </div>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => toggle("notif")}
            className="relative rounded-xl p-2 text-[#66716b] hover:bg-[#f9f9f9] bg-white"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#e5484d]" />
          </button>
          {openDropdown === "notif" && (
            <Dropdown>
              {notifications.map((n) => (
                <div key={n.id} className="flex items-start gap-3 px-4 py-3 hover:bg-[#f7faf8]">
                  <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#087a50]" />
                  <div>
                    <p className="text-sm text-[#151a17]">{n.text}</p>
                    <span className="text-[10px] text-[#89938d]">{n.time}</span>
                  </div>
                </div>
              ))}
            </Dropdown>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => toggle("profile")}
            className="ml-1 flex items-center gap-2.5 rounded-xl p-1.5 hover:bg-[#f7faf8]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#087a50] to-[#63b99a] text-sm font-semibold text-white">
              A
            </div>
            <div className="hidden text-left lg:block">
              <p className="text-sm font-semibold text-[#151a17]">Alex Morgan</p>
              <p className="text-xs text-[#89938d]">admin@worktrack.io</p>
            </div>
            <ChevronDown className="hidden h-4 w-4 text-[#89938d] lg:block" />
          </button>
          {openDropdown === "profile" && (
            <Dropdown>
              <button className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[#151a17] hover:bg-[#f7faf8] transition-colors">
                <User className="h-4 w-4 text-[#66716b]" />
                View Profile
              </button>
              <button className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[#151a17] hover:bg-[#f7faf8] transition-colors">
                <Settings className="h-4 w-4 text-[#66716b]" />
                Account Settings
              </button>
              <div className="my-1 border-t border-[#e8ece9]" />
              <button
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[#e5484d] hover:bg-[#fef2f2] transition-colors">
                <LogOut className="h-4 w-4 text-[#e5484d]" />
                {logoutMutation.isPending
                  ? "Signing Out..."
                  : "Sign Out"}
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
