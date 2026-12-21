import type { NextRequest } from "next/server";
import { attendanceRequest } from "@/lib/api/attendance-request";
import { invalidAttendancePath } from "@/app/api/bff/attendances/_shared";

export async function GET(request: NextRequest, context: {params:Promise<{id:string;kind:string}>}) {
  const { id, kind } = await context.params;
  if (!/^[1-9]\d*$/.test(id) || (kind !== "check-in" && kind !== "check-out")) return invalidAttendancePath();
  return attendanceRequest(request, {
    endpoint: `api/attendance-corrections/${id}/photos/${kind}`,
    method: "GET",
    queryKeys: [],
    photo: true,
  });
}
