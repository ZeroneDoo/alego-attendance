"use client";

import dynamic from "next/dynamic";
import { useContext } from "react";
import AccountContent from "@/components/layout/account-content";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import AdminDashboardPage from "@/features/dashboard/presentation/AdminDashboardPage";
import SuperAdminDashboardPage from "@/features/dashboard/presentation/SuperAdminDashboardPage";
import EmployeeDashboardPage from "@/features/dashboard/presentation/EmployeeDashboardPage";
import UnauthorizedPage from "@/features/dashboard/presentation/UnauthorizedPage";

const OperatorDashboard = dynamic(() => import("@/features/monitoring/presentation/MonitoringPage"));

export default function DashboardPage() {
  return <AccountContent><RoleDashboard /></AccountContent>;
}

function RoleDashboard() {
  const user = useContext(CurrentUser);
  switch (user?.role) {
    case "operator": return <OperatorDashboard view="dashboard" />;
    case "super_admin": return <SuperAdminDashboardPage />;
    case "admin": return <AdminDashboardPage />;
    case "employee": return <EmployeeDashboardPage user={user} />;
    default: return <UnauthorizedPage />;
  }
}
