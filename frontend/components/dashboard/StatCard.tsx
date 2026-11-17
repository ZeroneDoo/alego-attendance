import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

type StatCardProps = {
  title: string;
  value: number | string;
  icon: LucideIcon;
  delta?: number; // e.g. 12 => +12% vs last period
  tone?: "primary" | "secondary" | "tertiary" | "accent";
};

const iconTone: Record<NonNullable<StatCardProps["tone"]>, string> = {
  primary: "bg-primary text-white",
  secondary: "bg-secondary/15 text-secondary",
  tertiary: "bg-tertiary/20 text-primary",
  accent: "bg-accent/30 text-secondary",
};

export default function StatCard({
  title,
  value,
  icon: Icon,
  delta,
  tone = "primary",
}: StatCardProps) {
  const up = (delta ?? 0) >= 0;
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-xl",
            iconTone[tone]
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        {delta !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-xs font-medium",
              up ? "text-emerald-600" : "text-rose-600"
            )}
          >
            {up ? (
              <TrendingUp className="h-3.5 w-3.5" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5" />
            )}
            {Math.abs(delta)}%
          </span>
        )}
      </div>
      <p className="mt-4 text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-0.5 text-sm text-slate-500">{title}</p>
    </div>
  );
}