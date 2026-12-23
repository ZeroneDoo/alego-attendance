import { bffRequest } from "@/lib/api/bff-client";
import type { ApiResponse } from "@/lib/types/api-response";
import type { HolidayChange, Holidays, Week } from "../types/calendar";

const root = "work-calendar/";
export const calendarService = {
  week: () => bffRequest<ApiResponse<Week>>(root + "weekly"),
  save: (days: number[]) => bffRequest<ApiResponse<Week>>(root + "weekly", {
    method: "PUT", body: JSON.stringify({ days }),
  }),
  holidays: (year: number) => bffRequest<ApiResponse<Holidays>>(root + "holidays?year=" + year),
  change: ({ id, fields }: HolidayChange) => bffRequest<ApiResponse<{ id: number }>>(
    root + "holidays" + (id ? "/" + id : ""), {
      method: !fields ? "DELETE" : id ? "PATCH" : "POST",
      body: fields ? JSON.stringify(fields) : undefined,
    }),
};
