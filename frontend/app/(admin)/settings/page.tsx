import { Settings } from "lucide-react";
import PlaceholderPage from "@/components/shared/PlaceholderPage";

export default function SettingsPage() {
  return (
    <PlaceholderPage
      title="Pengaturan"
      subtitle="Konfigurasi aplikasi dan sistem"
      icon={Settings}
      description="Atur konfigurasi aplikasi, preferensi, integrasi API, dan pengaturan pengguna sistem."
    />
  );
}