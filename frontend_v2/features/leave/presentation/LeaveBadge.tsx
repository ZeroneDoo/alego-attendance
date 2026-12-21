import { CalendarDays, FileClock, HeartPulse } from "lucide-react";
import type { Category } from "../data/types/leave";

export const categories = {
  permission: { name: "Izin", icon: FileClock, tone: "amber", color: "bg-amber-50 text-amber-800" },
  sick: { name: "Sakit", icon: HeartPulse, tone: "rose", color: "bg-rose-50 text-rose-800" },
  leave: { name: "Cuti", icon: CalendarDays, tone: "violet", color: "bg-violet-50 text-violet-800" },
} as const;

export function LeaveBadge({ category }: { category: Category }) {
  const { icon: Icon, name, color } = categories[category];
  return <span className={"badge inline-flex items-center gap-1 " + color}><Icon size={14} />{name}</span>;
}
