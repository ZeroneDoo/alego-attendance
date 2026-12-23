"use client";

import CorrectionHistory from "@/features/correction/presentation/CorrectionHistory";
import LeavePage from "@/features/leave/presentation/LeavePage";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { CalendarCheck, CalendarOff, History } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import { useContext, useState } from "react";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import AdminAttendancePage from "@/features/attendance/presentation/AdminAttendancePage";
import EmployeeAttendancePage from "@/features/attendance/presentation/EmployeeAttendancePage";
import AccountContent from "@/components/layout/account-content";

export default function Page() {
  const user = useContext(CurrentUser);
  const [tab, setTab] = useState("attendance");
  const { press, fadeUp } = usePatterns();
  const reduced = useReducedMotion();
  if (!user?.is_active || !["employee","admin","super_admin"].includes(user.role)) return null;
  const personal = user.role === "employee";
  const tabs = [
    {id: "attendance", label: personal ? "Absensi Saya" : "Monitoring Absensi", icon: CalendarCheck},
    {id: "leave", label: personal ? "Riwayat Izin & Cuti" : "Izin & Cuti", icon: CalendarOff},
    {id: "corrections", label: "Riwayat Koreksi", icon: History},
  ];
  return (
    <AccountContent>
      <motion.header {...fadeUp} className="mb-4 min-w-0">
        <Breadcrumb icon={CalendarCheck} group="Kehadiran" title="Absensi" />
        <motion.div layoutScroll role="group" aria-label="Bagian absensi"
          className="mt-3 flex gap-5 overflow-x-auto border-b border-border">
          {tabs.map(({id,label,icon:Icon}) =>
            <motion.button {...press} key={id} aria-pressed={tab === id} onClick={() => setTab(id)}
              className={"relative shrink-0 cursor-pointer px-1 py-3 text-sm font-medium focus-visible:outline-offset-[-3px] " +
                (tab === id ? "text-primary-dark" : "text-muted hover:text-primary-dark")}>
              <span className="flex items-center gap-2">
                <Icon size={16}/>{label}
                {tab === id && <motion.span layoutId="attendance-underline" transition={{duration:reduced ? 0 : 0.25,ease:"easeOut"}}
                  className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary-dark"/>}
              </span>
            </motion.button>)}
        </motion.div>
      </motion.header>
      {tab === "corrections" ? <CorrectionHistory key={user.id} personal={personal}/> : tab === "leave" ? <LeavePage key={user.id} actor={user}/> : personal ? <EmployeeAttendancePage /> : <AdminAttendancePage />}
    </AccountContent>
  );
}
