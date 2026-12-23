export { attendanceRequest as leaveRequest } from "@/lib/api/attendance-request";

export type Context = { params: Promise<{ id: string }> };
export const fields = ["category", "start_date", "end_date", "reason", "attachment"];
