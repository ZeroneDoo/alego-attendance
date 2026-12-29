"use client";

import { useState } from "react";
import type { PaginationState } from "@tanstack/react-table";
import type { PaginatedResponse } from "@/lib/types";
import type { TablePage } from "./data-table";
import { serverPage } from "./table-state";

type Cursor = { key: string; size: number; start?: number; selected?: number };

// Reuse pages already fetched by infinite scroll when switching to numbered navigation.
export function useTablePages(filters: object) {
  const key = JSON.stringify(filters);
  const [saved, set] = useState<Cursor>({ key, size: 10 });
  const cursor = key === saved.key ? saved : { key, size: saved.size };
  if (key !== saved.key) set(cursor);
  return {
    params: { page: cursor.start, per_page: cursor.size },
    selected: cursor.selected,
    resume: () => set({ key, size: cursor.size }),
    navigate(next: PaginationState, cached: boolean) {
      const { page, per_page } = serverPage(next);
      set({ key, size: per_page, selected: page, start: cached ? cursor.start : page });
    },
  };
}

type PageQuery<T> = {
  data?: { pages: { data: PaginatedResponse<T> }[] };
  isPending: boolean;
  isFetching: boolean;
  isError: boolean;
  hasNextPage: boolean;
  isFetchNextPageError: boolean;
  refetch: () => unknown;
  fetchNextPage: () => unknown;
};

export function tablePage<T>(paging: ReturnType<typeof useTablePages>, query: PageQuery<T>, filtered: boolean) {
  const pages = query.data?.pages ?? [];
  const continuous = paging.selected === undefined;
  const selected = pages.find(p => p.data.current_page === paging.selected);
  const current = (continuous ? pages.at(-1) : selected)?.data;
  const items = continuous ? pages.flatMap(p => p.data.data) : current?.data ?? [];
  const totalCount = current?.total ?? 0;
  const page: TablePage = {
    total: totalCount,
    pagination: {
      pageIndex: (current?.current_page ?? paging.selected ?? 1) - 1,
      pageSize: current?.per_page ?? paging.params.per_page,
    },
    continuous, filtered,
    resume: paging.resume,
    onPage: next => paging.navigate(next, next.pageSize === paging.params.per_page &&
      pages.some(p => p.data.current_page === next.pageIndex + 1)),
    loading: query.isPending,
    fetching: query.isFetching,
    error: query.isError && (continuous || !query.isFetchNextPageError),
    retry: () => query.isFetchNextPageError ? query.fetchNextPage() : query.refetch(),
    loadMore: continuous && query.hasNextPage ? () => query.fetchNextPage() : undefined,
  };
  return { items, page, totalCount };
}
