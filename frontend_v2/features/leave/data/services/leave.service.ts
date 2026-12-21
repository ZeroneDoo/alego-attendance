import { bffRequest } from "@/lib/api/bff-client";
import type { ApiResponse } from "@/lib/types/api-response";
import type { Filters, Detail, Mutation, Preview, Result } from "../types/leave";

export const leaveService = {
  list: (params: Filters) => bffRequest<ApiResponse<Result>>("leaves", { params }),
  detail: (id: number) => bffRequest<ApiResponse<Detail>>("leaves/" + id),
  preview: (start_date: string, end_date: string) => bffRequest<ApiResponse<Preview>>("leaves/preview", { params: { start_date, end_date } }),
  save: (input: Mutation) => bffRequest<ApiResponse<{ id: number }>>(
    "form" in input ? "leaves" + (input.id ? "/" + input.id : "") : "leaves/" + input.id + "/cancel",
    "form" in input ? { method: input.id ? "PUT" : "POST", body: input.form } :
      { method: "POST", body: JSON.stringify({ version: input.version, cancellation_reason: input.cancellation_reason }) }),
};
