import { bffRequest } from "@/lib/api/bff-client";
import type { ApiResponse } from "@/lib/types/api-response";
import type { Category, Change, Choice, Filters, Page, Target } from "../types/target";

export const targetService = {
  list: (params: Filters) => bffRequest<ApiResponse<Page<Target>>>("targets", { params }),
  detail: (id: number) => bffRequest<ApiResponse<Target>>("targets/" + id),
  categories: () => bffRequest<ApiResponse<Category[]>>("target-categories"),
  candidates: (search: string, page: number) =>
    bffRequest<ApiResponse<Page<Choice & { division: string; code: string }>>>("target-members", { params: { search, page } }),
  change(input: Change) {
    const path = input.kind + (input.id ? "/" + input.id : "");
    if ("action" in input) return bffRequest<ApiResponse<{id: number}>>(path + "/" + input.action, {
      method: "POST", body: JSON.stringify({revision:input.revision}),
    });
    return bffRequest<ApiResponse<{id: number}>>(path, {
      method: input.id ? "PUT" : "POST",
      body: input.kind === "targets" ? input.form : JSON.stringify(Object.fromEntries(input.form)),
    });
  },
};
