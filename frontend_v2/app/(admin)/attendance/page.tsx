"use client";

import { useContext } from "react";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import AdminAttendancePage from "@/features/attendance/presentation/AdminAttendancePage";
import EmployeeAttendancePage from "@/features/attendance/presentation/EmployeeAttendancePage";
import AccountContent from "@/components/layout/account-content";

export default function Page() {
  const user = useContext(CurrentUser);
  return (
    <AccountContent>
      {user?.role === "employee" ? <EmployeeAttendancePage /> : <AdminAttendancePage />}
    </AccountContent>
  );
}
