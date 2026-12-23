import { useContext } from "react";
import { useQueryClient, useMutation, useQuery } from "@tanstack/react-query";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { customers } from "../../data/repositories/customer.repository";
import type { Filters } from "../../data/types/customer";

export function useCustomers(filters?: Filters, id?: number) {
  const user = useContext(CurrentUser)!;
  const key = ["customers", user.id, user.role];
  const client = useQueryClient();
  const categories = useQuery({ queryKey: [...key, "categories"], queryFn: customers.categories });
  const list = useQuery({ queryKey: [...key, "list", filters], queryFn: () => customers.list(filters!), enabled: !!filters });
  const detail = useQuery({ queryKey: [...key, "detail", id], queryFn: () => customers.detail(id!), enabled: !!id });
  const refresh = () => client.invalidateQueries({ queryKey: key });
  const save = useMutation({
    mutationFn: customers.change, retry: false, gcTime: 0, networkMode: "always",
    onSuccess: result => "duplicates" in result ? undefined : refresh(),
    onError: refresh,
  });
  return { user, categories, list, detail, save };
}
