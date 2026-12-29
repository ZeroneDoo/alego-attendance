import { Ellipsis, Eye, Pencil, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function RowActions({ name, detail, edit, secondary }: {
  name: string; detail: () => void; edit?: () => void;
  secondary?: { label: string; icon: LucideIcon; run: () => void; destructive?: boolean };
}) {
  const Icon = secondary?.icon;
  return <div className="flex justify-end gap-1">
    <Button variant="ghost" size="icon-sm" aria-label={"Detail "+name} title="Detail" onClick={detail}><Eye /></Button>
    {edit && <Button variant="ghost" size="icon-sm" aria-label={"Ubah "+name} title="Ubah" onClick={edit}><Pencil /></Button>}
    {secondary && Icon && <DropdownMenu>
      <DropdownMenuTrigger asChild><Button size="icon-sm" variant="ghost" aria-label={"Aksi lain "+name}><Ellipsis /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem variant={secondary.destructive ? "destructive" : "default"} onSelect={secondary.run}>
          <Icon />{secondary.label}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>}
  </div>;
}
