"use client";

import { ArrowUpRight, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export default function StatCard({
  title,
  value,
  delta,
  note,
  tone = "light",
}: {
  title: string;
  value: string;
  delta: number;
  note: string;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl p-6 transition duration-200 hover:-translate-y-1",
        dark
          ? "bg-gradient-to-br from-dz-forest to-dz-deep text-white shadow-lg"
          : "bg-white shadow-sm"
      )}
    >
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "text-sm font-semibold",
            dark ? "text-white/70" : "text-dz-muted"
          )}
        >
          {title}
        </span>
        <button
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-full transition",
            dark
              ? "bg-white/15 text-white hover:bg-white/25"
              : "bg-dz-card text-dz-ink hover:bg-dz-leaf/20"
          )}
          aria-label="Lihat detail"
        >
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>

      <p
        className={cn(
          "mt-5 text-4xl font-extrabold tracking-tight",
          dark ? "text-white" : "text-dz-ink"
        )}
      >
        {value}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold",
            dark ? "bg-white/20 text-white" : "bg-dz-leaf/20 text-dz-green"
          )}
        >
          <TrendingUp className="h-3 w-3" />
          {delta}%
        </span>
        <span className={cn("text-xs", dark ? "text-white/70" : "text-dz-muted")}>
          {note}
        </span>
      </div>
    </div>
  );
}