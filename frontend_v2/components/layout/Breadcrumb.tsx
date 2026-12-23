import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";

type Props = {
  icon: LucideIcon;
  group?: string;
  parent?: { label: string; href: "/customers" | "/crm/targets" };
  title: string;
};

export function Breadcrumb({ icon: Icon, group, parent, title }: Props) {
  return <nav aria-label="Jejak halaman" className="flex min-w-0 max-w-full flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-muted">
    <Icon size={17} aria-hidden className="shrink-0 text-primary-dark" />
    {group && <span>{group}</span>}
    {parent && <>
      <ChevronRight size={14} aria-hidden />
      <Link href={parent.href} className="hover:text-primary-dark focus-visible:text-primary-dark">{parent.label}</Link>
    </>}
    {(group || parent) && <ChevronRight size={14} aria-hidden />}
    <h1 aria-current="page" className="min-w-0 wrap-anywhere font-semibold text-foreground">{title}</h1>
  </nav>;
}
