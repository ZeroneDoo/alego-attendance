import { BarChart3 } from "lucide-react";
import PlaceholderPage from "@/components/shared/PlaceholderPage";

export default function EmployeeReportsPage() {
  return (
    <PlaceholderPage
      title="Laporan Karyawan"
      subtitle="Rekap laporan kinerja per karyawan"
      icon={BarChart3}
      description="Lihat rekap laporan kinerja, kehadiran, dan produktivitas karyawan dalam periode tertentu."
    />
  );
}