import { bffRequest } from "@/lib/api/bff-client";
import type { ApiResponse } from "@/lib/types/api-response";
import type { Category, Change, Customer, Filters, Listing, Saved } from "../types/customer";

export const customerService = {
  list: (params: Filters) => bffRequest<ApiResponse<Listing>>("customers", { params }),
  detail: (id: number) => bffRequest<ApiResponse<Customer>>("customers/" + id),
  categories: () => bffRequest<ApiResponse<Category[]>>("customer-categories"),
  change(input: Change) {
    const url = input.kind + (input.id ? "/" + input.id : "");
    if ("action" in input) return bffRequest<ApiResponse<Saved>>(url + "/" + input.action, { method: "POST", body: "{}" });
    return bffRequest<ApiResponse<Saved>>(url, {
      method: input.id ? "PUT" : "POST",
      body: input.kind === "customers" ? input.form : JSON.stringify(Object.fromEntries(input.form)),
    });
  },
};
