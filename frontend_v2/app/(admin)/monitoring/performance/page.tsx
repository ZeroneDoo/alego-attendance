import AccountContent from "@/components/layout/account-content";
import MonitoringPage from "@/features/monitoring/presentation/MonitoringPage";

export default function Page() {
  return <AccountContent><MonitoringPage view="performance" /></AccountContent>;
}
