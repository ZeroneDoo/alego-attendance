import { useContext } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { attendanceKeys } from "@/features/attendance/presentation/hooks/attendance.keys";
import { corrections } from "../data/repositories/correction.repository";
import type { Filters } from "../data/types/correction";

function useScope() {
  const user = useContext(CurrentUser);
  const id = user?.id ?? 0;
  return { id, key: ["corrections", id, user?.role] as const,
    allowed: !!user?.is_active && ["super_admin","admin","employee"].includes(user.role) };
}

export function useHistory(filters: Filters) {
  const { key, allowed } = useScope();
  return useQuery({ queryKey: [...key,"history",filters], queryFn: () => corrections.history(filters), enabled: allowed, retry: false });
}

export function useEvent(id: number) {
  const { key, allowed } = useScope();
  return useQuery({ queryKey: [...key,"event",id], queryFn: () => corrections.detail(id), enabled: allowed, retry: false, gcTime: 0 });
}

export function useSave() {
  const { id, key } = useScope();
  const cache = useQueryClient();
  return useMutation({ mutationFn: corrections.save, retry: false, gcTime: 0,
    onSettled: async () => {
      await Promise.all([key, attendanceKeys.scope(id), ["daily-reports", id]].map(queryKey =>
        cache.invalidateQueries({ queryKey })));
    },
  });
}
