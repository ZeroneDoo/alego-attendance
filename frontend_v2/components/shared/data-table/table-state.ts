import type { PaginationState } from "@tanstack/react-table";

export const pageSizes = [10, 25, 50, 100];

export function serverPage({ pageIndex, pageSize }: PaginationState) {
  return { page: pageIndex + 1, per_page: pageSize };
}

export function resize(pageSize: number): PaginationState {
  return { pageIndex: 0, pageSize };
}

export function tableState(count: number, loading?: boolean, error?: boolean, filtered?: boolean) {
  if (count) return "rows";
  if (error) return "error";
  if (loading) return "loading";
  return filtered ? "filtered" : "empty";
}

export function rowId(row: { id: number | string }) {
  return String(row.id);
}

export function canSort(server: boolean, sortable: boolean, serverSort: boolean) {
  return sortable && (!server || serverSort);
}
