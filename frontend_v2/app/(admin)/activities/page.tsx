import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { Activity } from "lucide-react";
import AccountContent from "@/components/layout/account-content";
import {ActivityTimeline} from "@/features/activity/presentation/ActivityTimeline";

export default function Page(){
  return <AccountContent><div className="space-y-4">
    <Breadcrumb icon={Activity} group="CRM" title="Aktivitas" />
    <ActivityTimeline context={{kind:"global"}}/>
  </div></AccountContent>;
}
