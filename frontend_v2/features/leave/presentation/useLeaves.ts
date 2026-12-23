import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { leaves } from "../data/repositories/leave.repository";
import type { Filters } from "../data/types/leave";

export type Access = { id: number; role: string };
const key = (actor: Access) => ["leaves", actor.id, actor.role] as const;

export function useLeaves(actor: Access, filters: Filters) {
  return useQuery({ queryKey: [...key(actor), "list", filters], queryFn: () => leaves.list(filters), retry: false });
}
export function useDetail(actor: Access, id: number) {
  return useQuery({ queryKey: [...key(actor), "detail", id], queryFn: () => leaves.detail(id), retry: false, gcTime: 0 });
}
export function usePreview(actor: Access, start: string, end: string) {
  return useQuery({ queryKey: [...key(actor), "preview", start, end], queryFn: () => leaves.preview(start, end),
    enabled: !!start && !!end && start <= end && actor.role !== "employee", retry: false, staleTime: 0 });
}
export function useSave(actor: Access) {
  const cache = useQueryClient();
  return useMutation({ mutationFn: leaves.save, retry: false, gcTime: 0,
    onSettled: async () => {
      await Promise.all([key(actor), ["attendances", actor.id], ["daily-reports", actor.id]].map(queryKey =>
        cache.invalidateQueries({ queryKey })));
    },
  });
}
