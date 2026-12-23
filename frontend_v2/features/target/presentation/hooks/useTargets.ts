import { targetScope } from "../../data/types/task";
import type { Actor } from "@/features/activity/data/types/activity";
import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import { targets } from "../../data/repositories/target.repository";
import type { Filters } from "../../data/types/target";

export function useTargetChoices(user:Actor, kind: "employee" | "customer", search: string) {
  const key = targetScope(user);
  return useInfiniteQuery({
    queryKey: [...key, kind, search], initialPageParam: 1, staleTime: 0,
    queryFn: ({pageParam}) => targets.choices(kind, search, pageParam),
    getNextPageParam: last => last.current_page < last.last_page ? last.current_page + 1 : undefined,
  });
}

export function useTargets(user:Actor, filters?: Filters, id?: number) {
  const client = useQueryClient();
  const key = targetScope(user);
  const categories = useQuery({ queryKey: [...key,"categories"], queryFn: targets.categories });
  const list = useQuery({ queryKey: [...key,"list",filters], enabled: !!filters,
    queryFn: () => targets.list(filters!), staleTime: 0 });
  const detail = useQuery({ queryKey: [...key,"detail",id], enabled: !!id,
    queryFn: () => targets.detail(id!), staleTime: 0 });
  const save = useMutation({
    mutationFn: targets.change, retry: false, gcTime: 0, networkMode: "always",
    onSettled: () => client.invalidateQueries({ queryKey: key }),
  });
  return { user, manage: ["admin","super_admin"].includes(user.role), categories, list, detail, save };
}
