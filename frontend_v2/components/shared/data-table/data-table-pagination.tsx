import { ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight } from "lucide-react";
import type { PaginationState } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination";
import { NativeSelect } from "@/components/ui/native-select";
import { pageSizes, resize } from "./table-state";

export function DataTablePagination({ pageIndex, pageSize, total, count, change, continuous, resume }: PaginationState & {
  total: number; count: number; change: (next: PaginationState) => void; continuous?: boolean; resume?: () => void;
}) {
  const last = Math.max(0, Math.ceil(total / pageSize) - 1);
  const start = continuous ? 0 : pageIndex * pageSize;
  const controls = [
    ["Pertama", ChevronsLeft, 0, pageIndex <= 0],
    ["Sebelumnya", ChevronLeft, pageIndex - 1, pageIndex <= 0],
    ["Berikutnya", ChevronRight, pageIndex + 1, pageIndex >= last],
    ["Terakhir", ChevronsRight, last, pageIndex >= last],
  ] as const;
  return <Pagination className="flex-wrap items-center justify-between gap-3 border-t border-border p-3 text-xs text-muted">
    <span>{count ? "Menampilkan "+(start+1)+"–"+(start+count)+" dari "+total+" data" : total+" data"}</span>
    <label className="flex items-center gap-2">Baris per halaman
      <NativeSelect size="sm" value={pageSize} onChange={event => change(resize(Number(event.target.value)))}>
        {[...new Set([...pageSizes,pageSize])].map(n => <option key={n} value={n}>{n}</option>)}
      </NativeSelect>
    </label>
    {resume && !continuous && <Button size="sm" variant="link" onClick={resume}>Gulir otomatis</Button>}
    <span>Halaman {continuous && pageIndex ? "1–" : ""}{pageIndex+1} dari {last+1}</span>
    <PaginationContent>
      {controls.map(([label,Icon,index,disabled]) => <PaginationItem key={label}>
        <Button size="icon-sm" variant="outline" aria-label={"Halaman "+label.toLowerCase()} title={label}
          disabled={disabled} onClick={() => change({ pageIndex:index, pageSize })}><Icon /></Button>
      </PaginationItem>)}
    </PaginationContent>
  </Pagination>;
}
