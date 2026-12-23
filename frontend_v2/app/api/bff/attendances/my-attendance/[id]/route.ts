import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";
import { invalidAttendancePath } from "@/app/api/bff/attendances/_shared";

export async function GET(request: NextRequest, context: RouteContext<"/api/bff/attendances/my-attendance/[id]">) {
  const { id } = await context.params;
  if (!/^[1-9]\d*$/.test(id)) return invalidAttendancePath();
  return handleBffRequest(request, {
    endpoint: `api/attendances/my-attendance/${id}`,
    method: "GET",
    queryKeys: [],
  });
}
