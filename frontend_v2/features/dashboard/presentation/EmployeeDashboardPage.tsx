import type { MeApiResponse } from "@/features/auth/data/types/auth.type";
import AttendanceSnapshot from "./components/AttendanceSnapshot";

export default function EmployeeDashboardPage({ user }: { user: MeApiResponse["data"] }) {
  const profile = user.employee;
  const detail = [profile?.employee_code, profile?.position, profile?.division?.name ?? "Divisi belum tersedia"]
    .filter(Boolean).join(" · ");
  return <AttendanceSnapshot name={user.name} detail={detail} />;
}
