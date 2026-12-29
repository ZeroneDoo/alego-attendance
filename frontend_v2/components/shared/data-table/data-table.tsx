"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { flexRender, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable,
  type ColumnDef, type OnChangeFn, type PaginationState, type SortingState, type VisibilityState } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, SearchX, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DataTablePagination } from "./data-table-pagination";
import { canSort, tableState } from "./table-state";

export type TablePage = {
  pagination: PaginationState;
  onPage: (next: PaginationState) => void;
  total?: number;
  filtered?: boolean;
  loading?: boolean;
  fetching?: boolean;
  error?: boolean;
  retry: () => void;
  continuous?: boolean;
  resume?: () => void;
  loadMore?: () => void;
};

type Props<T> = TablePage & {
  label: string;
  data: T[];
  columns: ColumnDef<T>[];
  getRowId: (row: T) => string;
  mobile?: (row: T, index: number) => ReactNode;
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  visibility?: VisibilityState;
  onVisibilityChange?: OnChangeFn<VisibilityState>;
};

export function DataTable<T>({ label, data, columns, getRowId, mobile, sorting, onSortingChange, visibility,
  onVisibilityChange, pagination, onPage, total, loading, fetching, filtered, error, retry,
  continuous, resume, loadMore }: Props<T>) {
  const server = total !== undefined;
  const sortable = !!sorting && !!onSortingChange;
  const table = useReactTable({
    columns, data, getRowId,
    state: { pagination, sorting: sorting ?? [], columnVisibility: visibility ?? {} },
    getCoreRowModel: getCoreRowModel(),
    manualPagination: server,
    rowCount: total,
    getPaginationRowModel: server ? undefined : getPaginationRowModel(),
    autoResetPageIndex: false,
    manualSorting: server,
    enableSorting: sortable,
    getSortedRowModel: !server && sortable ? getSortedRowModel() : undefined,
    onSortingChange: updater => {
      onSortingChange?.(updater);
      if (pagination.pageIndex) onPage({ ...pagination, pageIndex: 0 });
    },
    onColumnVisibilityChange: onVisibilityChange,
  });
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!continuous || !sentinel.current || !loadMore || fetching || error || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        loadMore();
      }
    });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [continuous, loadMore, fetching, error]);

  const rows = table.getRowModel().rows;
  const state = tableState(rows.length, loading, error, filtered);
  const count = total ?? data.length;
  const offset = continuous ? 0 : pagination.pageIndex * pagination.pageSize;
  const failure = <div role="alert" className="flex flex-wrap items-center justify-center gap-3 p-4 text-sm text-destructive">
    Gagal memuat data {label}. <Button variant="outline" disabled={fetching} onClick={retry}>Coba lagi</Button>
  </div>;
  if (state === "error") return <>{failure}{resume && !continuous && <Button variant="link" onClick={resume}>Kembali ke halaman pertama</Button>}</>;
  if (state === "loading" && fetching === false) return <p role="status" className="p-4 text-sm">Periksa koneksi Anda.</p>;
  return <div className="min-w-0 overflow-hidden bg-card" aria-busy={!!fetching || !!loading}>
    {state === "loading" && <span role="status" className="sr-only">Memuat data {label}…</span>}
    {error && failure}
    {state === "empty" || state === "filtered" ? <Empty role="status" className="border-0">
      <EmptyHeader><EmptyMedia variant="icon">{filtered ? <SearchX /> : <Inbox />}</EmptyMedia>
        <EmptyTitle className="text-sm">{count > 0 ? "Halaman ini kosong." : filtered ? "Tidak ada hasil yang cocok." : "Belum ada data "+label+"."}</EmptyTitle>
      </EmptyHeader>
    </Empty> : <>
      <div className={mobile ? "hidden md:block" : undefined}>
        <Table aria-label={"Daftar "+label}>
          <TableHeader className="bg-background text-xs">
            {table.getHeaderGroups().map(group => <TableRow key={group.id}>
              {group.headers.map(header => {
                const column = header.column;
                const order = column.getIsSorted();
                const Icon = order === "asc" ? ArrowUp : order === "desc" ? ArrowDown : ArrowUpDown;
                const content = header.isPlaceholder ? null : flexRender(column.columnDef.header, header.getContext());
                return <TableHead key={header.id} scope="col" colSpan={header.colSpan}
                  className={column.id === "actions" ? "px-4 text-right font-medium text-slate-600" : "px-4 font-medium text-slate-600"}
                  aria-sort={order === "asc" ? "ascending" : order === "desc" ? "descending" : undefined}>
                  {canSort(server, column.getCanSort(), column.columnDef.enableSorting === true) ? <Button size="sm" variant="ghost" onClick={column.getToggleSortingHandler()}>{content}<Icon /></Button> : content}
                </TableHead>;
              })}
            </TableRow>)}
          </TableHeader>
          <TableBody>
            {state === "loading" ? Array.from({length:Math.min(10,pagination.pageSize)}, (_,i) =>
              <TableRow key={i}>{table.getVisibleLeafColumns().map(col => <TableCell className="h-16 px-4" key={col.id}><Skeleton className="h-4 w-full"/></TableCell>)}</TableRow>) :
              rows.map(row => <TableRow key={row.id}>
                {row.getVisibleCells().map(cell => <TableCell key={cell.id} className="px-4 py-3">{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>)}
              </TableRow>)}
          </TableBody>
        </Table>
      </div>
      {mobile && <div className="grid min-w-0 grid-cols-1 gap-2.5 p-2.5 md:hidden">
        {state === "loading" ? [0,1,2].map(i => <Skeleton key={i} className="h-44"/>) :
          rows.map((row,i) => <div key={row.id} className="min-w-0">{mobile(row.original,offset+i)}</div>)}
      </div>}
    </>}
    {fetching && state !== "loading" && <div role="status" className="flex items-center justify-center gap-2 p-2 text-xs text-muted"><Spinner />Memuat {label}…</div>}
    {continuous && loadMore && !error && <div ref={sentinel} className="text-center">
      <Button variant="link" disabled={fetching} onClick={loadMore}>Muat lagi</Button>
    </div>}
    {offset >= count && offset > 0 ? <Button variant="link" onClick={() => onPage({ ...pagination, pageIndex: 0 })}>Kembali ke halaman pertama</Button> : state !== "loading" && <DataTablePagination {...pagination} total={count} count={rows.length}
      continuous={continuous} resume={resume} change={onPage}/>}
  </div>;
}
