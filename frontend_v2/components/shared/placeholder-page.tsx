import { Construction } from "lucide-react";
import AccountContent from "@/components/layout/account-content";

export default function PlaceholderPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <AccountContent>
      <h1 className="page-title">{title}</h1>
      <p className="mt-1 text-sm text-muted">{description}</p>
      <div className="panel mt-4 flex items-center gap-3 p-panel">
        <span className="rounded-control bg-pale-green p-2 text-primary-dark"><Construction size={20} /></span>
        <p className="font-medium">Fitur ini masih dalam pengembangan.</p>
      </div>
    </AccountContent>
  );
}
