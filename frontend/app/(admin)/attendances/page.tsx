import { CalendarCheck } from "lucide-react";
import PlaceholderPage from "@/components/shared/PlaceholderPage";

export default function AttendancesPage() {
  return (
    <PlaceholderPage
      title="Absensi"
      subtitle="Pantau kehadiran harian karyawan"
      icon={CalendarCheck}
      description="Pantau rekapitulasi absensi, kehadiran, keterlambatan, cuti, dan kehadiran WFA seluruh karyawan."
    />
  );
}