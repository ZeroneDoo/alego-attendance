"use client";

import CorrectionHistory from "@/features/correction/presentation/CorrectionHistory";
import LeavePage from "@/features/leave/presentation/LeavePage";
import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import { useContext, useState } from "react";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import AdminAttendancePage from "@/features/attendance/presentation/AdminAttendancePage";
import EmployeeAttendancePage from "@/features/attendance/presentation/EmployeeAttendancePage";
import AccountContent from "@/components/layout/account-content";

export default function Page() {
  const user = useContext(CurrentUser);
  const [tab, setTab] = useState(0);
  const { press } = usePatterns();
  if (!user?.is_active || !["employee","admin","super_admin"].includes(user.role)) return null;
  const personal = user.role === "employee";
  return (
    <AccountContent>
      <div className="mb-4 flex w-fit max-w-full gap-1 rounded-xl border border-border bg-card p-1 shadow-sm" role="group" aria-label="Bagian absensi">
        {[personal ? "Absensi Saya" : "Monitoring Absensi", personal ? "Riwayat Izin & Cuti" : "Izin & Cuti", "Riwayat Koreksi"].map((label,i) =>
          <motion.button {...press} key={label} aria-pressed={tab === i} onClick={() => setTab(i)}
            className={"min-w-0 cursor-pointer rounded-control px-2 py-2 text-xs font-medium sm:px-4 sm:text-sm " + (tab === i ? "bg-pale-green text-primary-dark" : "text-muted hover:bg-background")}>{label}</motion.button>)}
      </div>
      {tab === 2 ? <CorrectionHistory key={user.id} personal={personal}/> : tab === 1 ? <LeavePage key={user.id} actor={user}/> : personal ? <EmployeeAttendancePage /> : <AdminAttendancePage />}
    </AccountContent>
  );
}
