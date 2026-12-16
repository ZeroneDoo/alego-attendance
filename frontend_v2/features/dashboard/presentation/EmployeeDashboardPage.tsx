import { EmployeeReportOverview } from "@/features/daily-report/presentation/components/ReportOverview";
import type { MeApiResponse } from "@/features/auth/data/types/auth.type";
import StatCard from "./components/StatCard";
import AttendanceSnapshot from "./components/AttendanceSnapshot";

export default function EmployeeDashboardPage({ user }: { user: MeApiResponse["data"] }) {
  const profile = user.employee;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#151a17]">Dashboard</h1>
        <p className="mt-1 text-sm text-[#66716b]">Profil, absensi, dan laporan harian Anda.</p>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <StatCard data={{ id: "profile", title: "Nama karyawan", value: user.name,
          subtitle: profile?.employee_code || "Kode karyawan belum tersedia", icon: "users", highlight: true }} />
        <StatCard data={{ id: "division", title: "Divisi", value: profile?.division?.name || "Belum tersedia",
          subtitle: profile?.position || "Jabatan belum tersedia", icon: "division" }} />
      </div>
      <AttendanceSnapshot />
      <EmployeeReportOverview />
    </div>
  );
}
