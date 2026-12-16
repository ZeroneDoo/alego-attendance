import { bffRequest } from "@/lib/api/bff-client";
import type { ApiResponse } from "@/lib/types/api-response";
import type { Hours, WorkSchedule } from "../types/work-schedule.type";

type Response = ApiResponse<WorkSchedule>;

export const scheduleService = {
  get: () => bffRequest<Response>("work-schedule"),
  update: ({ start_time, end_time }: Hours) => bffRequest<Response>("work-schedule", {
    method: "PUT", body: JSON.stringify({ start_time, end_time }),
  }),
};
