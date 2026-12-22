import { Skeleton } from "@/components/ui/Skeleton";
import type { LucideIcon } from "lucide-react";
import { Result, type Source } from "./Dashboard";

const tones = {
  emerald: "bg-pale-green text-primary-dark",
  blue: "bg-blue-50 text-blue-700",
  violet: "bg-violet-50 text-violet-700",
  rose: "bg-rose-50 text-rose-700",
  neutral: "bg-slate-100 text-slate-700",
  amber: "bg-amber-50 text-amber-800",
};

export default function StatCard({ title, value, hint, icon: Icon, tone, query, compact, loading }: {
  title: string; value?: number | string; hint?: string; icon: LucideIcon; tone: keyof typeof tones; query?: Source; compact?: boolean; loading?: boolean;
}) {
  const metric = <>
    <div className="relative mb-1 text-2xl leading-tight font-semibold tracking-tight tabular-nums sm:text-kpi">
      {loading ? <><span aria-hidden="true">&nbsp;</span><Skeleton className="absolute inset-y-1 left-0 w-2/5"/></> : value ?? "—"}
    </div>
    {hint && <p className="text-xs leading-5 text-muted">{hint}</p>}
  </>;
  return <section className={compact ? "panel flex h-full items-center justify-between p-3 min-[480px]:block sm:p-4" : "panel h-full p-3 sm:px-panel sm:py-4"}>
    <h2 className={"flex min-h-10 items-start justify-between gap-1 text-label font-medium leading-5 text-slate-600 sm:min-h-9 " +
      (compact ? "max-[480px]:min-h-0 max-[480px]:flex-row-reverse max-[480px]:items-center max-[480px]:gap-2" : "")}>
      {title}
      <span className={"grid size-6 shrink-0 place-items-center rounded-control sm:size-9 " + tones[tone]}>
        <Icon size={17} aria-hidden />
      </span>
    </h2>
    {query ? <Result query={query} compact>{metric}</Result> : metric}
  </section>;
}
