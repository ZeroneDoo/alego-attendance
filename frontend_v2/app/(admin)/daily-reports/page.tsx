"use client";

import { useContext } from "react";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import AdminDailyReportPage from "@/features/daily-report/presentation/AdminDailyReportPage";
import AccountContent from "@/components/layout/account-content";
import DailyReportPage from "@/features/daily-report/presentation/DailyReportPage";

export default function Page() {
  const user = useContext(CurrentUser);
  const staff = user?.role === "admin" || user?.role === "super_admin";
  return <AccountContent>{user?.is_active && (staff ? <AdminDailyReportPage /> :
    user.role === "employee" ? <DailyReportPage /> : null)}</AccountContent>;
}
