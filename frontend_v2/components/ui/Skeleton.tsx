import type { ReactNode } from "react";
import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div aria-hidden="true"
      data-slot="skeleton"
      className={cn("motion-safe:animate-pulse rounded-control bg-current/10", className)}
      {...props}
    />
  )
}

export { Skeleton }

export function LoadingRegion({ label, children, className = "" }: {
  label: string; children: ReactNode; className?: string;
}) {
  return <div role="status" className="contents">
    <span className="sr-only">{label}</span>
    <div aria-busy="true" aria-hidden="true" className={className}>{children}</div>
  </div>;
}

export function LoadingRows({ label, count = 3 }: { label: string; count?: number }) {
  return <LoadingRegion label={label} className="mt-4 w-full space-y-4">
    {Array.from({ length: count }, (_, i) => <div key={i} className="flex justify-between gap-4">
      <Skeleton className="h-5 w-1/2" /><Skeleton className="h-5 w-1/4" />
    </div>)}
  </LoadingRegion>;
}

export function TableSkeleton({ label, columns }: { label: string; columns: number }) {
  return <LoadingRegion label={label} className="divide-y divide-border">
    {Array.from({ length: 6 }, (_, row) => <div key={row} className="flex items-center gap-4 p-4">
      {row > 0 && <Skeleton className="size-9 shrink-0 rounded-full" />}
      {Array.from({ length: columns }, (_, col) => <Skeleton key={col}
        className={"h-4 flex-1 " + (col > 1 ? "hidden md:block" : "")} />)}
    </div>)}
  </LoadingRegion>;
}
