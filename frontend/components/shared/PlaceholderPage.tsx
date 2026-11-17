import type { LucideIcon } from "lucide-react";
import { Construction } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";

export default function PlaceholderPage({
  title,
  subtitle,
  icon: Icon,
  description,
}: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  description: string;
}) {
  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} />
      <Card className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/30 text-secondary">
          <Icon className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-slate-800">{title}</h2>
        <p className="mt-1.5 max-w-md text-sm text-slate-500">{description}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-accent/20 px-3 py-1 text-xs font-medium text-secondary">
          <Construction className="h-3.5 w-3.5" />
          Modul dalam pengembangan
        </span>
      </Card>
    </div>
  );
}