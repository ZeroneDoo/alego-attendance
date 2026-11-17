import { ClipboardList } from "lucide-react";
import PlaceholderPage from "@/components/shared/PlaceholderPage";

export default function ActivitiesPage() {
  return (
    <PlaceholderPage
      title="Activity"
      subtitle="Pantau aktivitas harian karyawan"
      icon={ClipboardList}
      description="Pantau dan kelola aktivitas harian karyawan, progres pengerjaan, dan keterkaitannya dengan target."
    />
  );
}