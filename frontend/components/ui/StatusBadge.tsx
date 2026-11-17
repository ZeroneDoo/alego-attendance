import { cn } from "@/lib/utils";
import type { ActivityStatus } from "@/types";

const styles: Record<ActivityStatus, string> = {
  Completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "In Progress": "bg-secondary/15 text-secondary ring-tertiary/40",
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
};

export default function StatusBadge({ status }: { status: ActivityStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        styles[status]
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}