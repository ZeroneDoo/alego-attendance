import { bffRequest } from "@/lib/api/bff-client";
import type { ApiResponse } from "@/lib/types/api-response";
import type { AttendanceRecord } from "@/features/attendance/data/types/attendance.type";
import type { Filters, Detail, History, Change } from "../types/correction";

const root = "attendance-corrections";
export const correctionService = {
  history: (params: Filters) => bffRequest<ApiResponse<History>>(root, { params }),
  detail: (id: number) => bffRequest<ApiResponse<Detail>>(root + "/" + id),
  save: ({ id, fields }: Change) => bffRequest<ApiResponse<AttendanceRecord>>(root + (id ? "/" + id : ""),
    { method: id ? "PATCH" : "POST", body: JSON.stringify(fields) }),
  photo: (id: number, kind: "in" | "out") => "/api/bff/" + root + "/" + id + "/photos/check-" + kind,
};
