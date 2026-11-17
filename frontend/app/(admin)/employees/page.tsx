import { Users } from "lucide-react";
import PlaceholderPage from "@/components/shared/PlaceholderPage";

export default function EmployeesPage() {
  return (
    <PlaceholderPage
      title="Karyawan"
      subtitle="Kelola data karyawan perusahaan"
      icon={Users}
      description="Kelola data karyawan, status kepegawaian, divisi, jabatan, dan informasi kontak seluruh karyawan."
    />
  );
}