import { Children, type ReactNode } from "react";
import { CalendarDays } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import type { UseQueryResult } from "@tanstack/react-query";
import { usePatterns } from "@/components/ui/motion";
import { Failure } from "@/components/ui/Failure";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { primary, secondary } from "@/components/ui/Button";
import { dateLabel } from "@/features/attendance/presentation/attendance";

export type Source = Pick<UseQueryResult, "data" | "error" | "isLoading" | "isPaused" | "refetch">;

export function Result({ query, children, compact }: { query: Source; children: ReactNode; compact?: boolean }) {
  if (query.data == null && query.isLoading) return <LoadingRegion label="Memuat ringkasan" className="space-y-3">
    <Skeleton className={compact ? "h-8 w-1/2" : "h-40 w-full"} /><Skeleton className="h-3 w-3/4" />
  </LoadingRegion>;
  return <>
    {query.error && <Failure error={query.error} retry={() => void query.refetch()} />}
    {query.isPaused && <p role="status">Periksa koneksi Anda.</p>}
    {query.data != null && children}
  </>;
}

export function Heading({ title, detail, date }: { title: string; detail: string; date?: string }) {
  const { fadeUp } = usePatterns();
  return <motion.header {...fadeUp} className="flex flex-wrap items-center justify-between gap-2">
    <div className="min-w-0 wrap-anywhere">
      <h1 className="page-title">{title}</h1>
      <p className="mt-1 text-sm text-slate-600">{detail}</p>
    </div>
    {date && <div className="flex items-center gap-2 rounded-control border border-border bg-card px-3 py-2 text-label font-medium">
      <CalendarDays size={16} className="text-primary-dark" />{dateLabel(date)} · WIB
    </div>}
  </motion.header>;
}

export function Grid({ layout, children }: { layout: "metrics" | "charts" | "pair" | "personal"; children: ReactNode }) {
  const { stagger, item } = usePatterns();
  const columns = {
    metrics: "grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4",
    charts: "gap-4 md:grid-cols-[minmax(0,2fr)_minmax(285px,1fr)]",
    personal: "gap-4 md:grid-cols-2",
    pair: "gap-4 xl:grid-cols-2",
  };
  return <motion.div {...stagger} className={"grid " + columns[layout]}>
    {Children.map(children, (child, i) => <motion.div className="min-w-0" custom={i} variants={item}>{child}</motion.div>)}
  </motion.div>;
}

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="panel relative h-full min-w-0 p-4 sm:p-panel">
    <h2 className="mb-3 text-section font-semibold tracking-tight">{title}</h2>
    {children}
  </section>;
}

export function Action({ href, label, emphasis }: { href: string; label: string; emphasis?: boolean }) {
  const { press } = usePatterns();
  return <motion.div {...press} className="w-fit">
    <Link className={emphasis ? primary : secondary} href={href} prefetch={false}>{label}</Link>
  </motion.div>;
}

export function Preview({ columns, rows, empty }: {
  columns: string[]; rows: { id: number; cells: ReactNode[] }[]; empty: string;
}) {
  const { stagger, item } = usePatterns();
  if (!rows.length) return <p className="py-6 text-sm text-muted">{empty}</p>;
  return <table className="w-full table-fixed text-left text-label wrap-anywhere">
    <thead className="bg-background text-xs text-slate-600 max-sm:sr-only">
      <tr>{columns.map((col, i) => <th scope="col" key={col} className={"p-2 font-medium " +
        (i === 0 ? "w-[34%] rounded-l-lg" : i === columns.length - 1 ? "w-[29%] rounded-r-lg" : "")}>{col}</th>)}</tr>
    </thead>
    <motion.tbody {...stagger} className="divide-y divide-border">
      {rows.map(({ id, cells }, i) => <motion.tr key={id} variants={item} custom={i}
        className="max-sm:grid max-sm:gap-1 max-sm:py-2.5">
        {cells.map((cell, j) => <td key={columns[j]} className="sm:px-2 sm:py-2.5 max-sm:flex max-sm:justify-between max-sm:gap-2 max-sm:text-right">
          <span aria-hidden className="shrink-0 text-xs text-muted sm:hidden">{columns[j]}</span>
          <div className="min-w-0">{cell}</div>
        </td>)}
      </motion.tr>)}
    </motion.tbody>
  </table>;
}
