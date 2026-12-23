"use client";

import { useContext, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { ApiError } from "@/lib/types/api-error";
import { reportRepository as repo } from "../../data/repositories/daily-report.repository";
import type { AdminReport, DailyReport, HistoryParams, ListParams, MonitoringParams, NoteInput, Page, ReportInput } from "../../data/types/daily-report.type";
import { boundary, mutationPolicy } from "../eligibility";
import { uncertainNote } from "../monitoring";
import { access, refreshNotes, refreshReports, reportKeys as keys } from "./report.keys";

function useAccess() {
  return access(useContext(CurrentUser));
}

const validId = (id: number) => Number.isSafeInteger(id) && id > 0;

export function useTodayReport() {
  const { id, personal } = useAccess();
  const result = useQuery({
    queryKey: keys.today(id), queryFn: repo.today, enabled: personal, retry: false,
    staleTime: 0, refetchOnWindowFocus: true, refetchInterval: 60000, refetchIntervalInBackground: false,
  });
  const { data, dataUpdatedAt, refetch } = result;
  const expired = useBoundary(personal, data, dataUpdatedAt, refetch);
  return { ...result, expired };
}

function useBoundary(active: boolean, data: Parameters<typeof boundary>[0] | undefined,
  dataUpdatedAt: number, refetch: (options: { cancelRefetch: boolean }) => Promise<unknown>) {
  const [expired, setExpired] = useState<number>();
  useEffect(() => {
    if (!active) return;
    function refresh() {
      if (document.visibilityState === "visible") void refetch({ cancelRefetch: false });
    }
    window.addEventListener("focus", refresh);
    const delay = data ? boundary(data) : NaN;
    const timer = Number.isFinite(delay) && delay > 0 ? window.setTimeout(() => {
      setExpired(dataUpdatedAt);
      refresh();
    }, Math.max(0, dataUpdatedAt + delay - Date.now())) : undefined;
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [active, data, dataUpdatedAt, refetch]);
  return expired === dataUpdatedAt;
}

export function useHistory(filters: HistoryParams) {
  const { id, personal } = useAccess();
  return useQuery({ queryKey: keys.history(id, filters), queryFn: () => repo.history(filters),
    enabled: personal, retry: false, staleTime: 0 });
}

export function useReportDetail(report: number, staff = false) {
  const { id, personal, admin } = useAccess();
  return useQuery<AdminReport | DailyReport>({ queryKey: keys.detail(id, report, staff),
    queryFn: () => staff ? repo.adminDetail(report) : repo.detail(report),
    enabled: validId(report) && (staff ? admin : personal), retry: false, staleTime: 0 });
}

export function useNotes(report: number, page: Page, staff = false) {
  const { id, personal, admin } = useAccess();
  return useQuery({ queryKey: keys.notes(id, report, staff, page),
    queryFn: () => staff ? repo.adminNotes(report, page) : repo.notes(report, page),
    enabled: validId(report) && (staff ? admin : personal), retry: false, staleTime: 0 });
}

export function useSaveReport() {
  const client = useQueryClient();
  const { id, personal } = useAccess();
  return useMutation({
    ...mutationPolicy,
    mutationFn: ({ input, report }: { input: ReportInput; report?: number }) => {
      if (!personal || (report !== undefined && !validId(report))) throw new ApiError("Akses ditolak.", 403);
      return repo.save(input, report);
    },
    onSuccess: saved => refreshReports(client, id, saved.id),
    onError: async (error, variables) => {
      if (error instanceof ApiError && [401, 403].includes(error.status)) return;
      await client.cancelQueries({ queryKey: keys.today(id) });
      await refreshReports(client, id, variables.report);
    },
  });
}

export function useReportList(filters: ListParams) {
  const { id, admin } = useAccess();
  return useQuery({ queryKey: keys.list(id, filters, false), queryFn: () => repo.list(filters), enabled: admin, retry: false });
}

export function useReportMonitoring(filters: MonitoringParams) {
  const { id, admin } = useAccess();
  const result = useQuery({
    queryKey: keys.list(id, filters, true), queryFn: () => repo.monitoring(filters),
    enabled: admin, retry: false, staleTime: 0, refetchOnWindowFocus: true,
    refetchInterval: query => !filters.date || filters.date === query.state.data?.server_now.slice(0, 10) ? 60000 : false,
    refetchIntervalInBackground: false,
  });
  const current = !filters.date || filters.date === result.data?.server_now.slice(0, 10);
  useBoundary(admin, current ? result.data : undefined, result.dataUpdatedAt, result.refetch);
  return result;
}

export type NoteChange = { action: "create"; input: NoteInput } | { action: "edit"; noteId: number; input: NoteInput }
  | { action: "delete"; noteId: number };

export function useChangeNote(report: number) {
  const { id, admin } = useAccess();
  const client = useQueryClient();
  return useMutation({
    ...mutationPolicy,
    mutationFn: async (change: NoteChange) => {
      if (!admin || !validId(report) || ("noteId" in change && !validId(change.noteId))) throw new ApiError("Akses ditolak.", 403);
      if (change.action === "create") return repo.addNote(report, change.input);
      if (change.action === "edit") return repo.editNote(report, change.noteId, change.input);
      return repo.deleteNote(report, change.noteId);
    },
    onSuccess: () => refreshNotes(client, id, report),
    onError: error => {
      const status = error instanceof ApiError ? error.status : undefined;
      if (uncertainNote(status) || status === 404) {
        return refreshNotes(client, id, report);
      }
    },
  });
}
