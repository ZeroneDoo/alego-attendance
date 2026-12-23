import type { QueryClient } from "@tanstack/react-query";
import type { AttendanceParams, MonitoringParams, PersonalAttendanceParams } from "../../data/types/attendance.type";

const scope = (userId: number) => ["attendances", userId] as const;

export const attendanceKeys = {
  scope,
  list: (userId: number, filters: AttendanceParams) =>
    [...scope(userId), "admin", "list", filters] as const,
  monitoring: (userId: number, filters: MonitoringParams) =>
    [...scope(userId), "admin", "monitoring", filters] as const,
  detail: (userId: number, id: number) =>
    [...scope(userId), "admin", "detail", id] as const,
  history: (userId: number, filters: PersonalAttendanceParams) =>
    [...scope(userId), "mine", "history", filters] as const,
  personalDetail: (userId: number, id: number) =>
    [...scope(userId), "mine", "detail", id] as const,
  calendar: (userId: number, month: string) =>
    [...scope(userId), "mine", "calendar", month] as const,
  today: (userId: number) => [...scope(userId), "mine", "today"] as const,
};

export function invalidateAttendance(client: QueryClient, userId: number) {
  return client.invalidateQueries({ queryKey: scope(userId) });
}
