import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";
import { invalidAttendancePath } from "@/app/api/bff/attendances/_shared";

export async function GET(request: NextRequest, context: RouteContext<"/api/bff/attendances/[id]/photos/[kind]">) {
  const { id, kind } = await context.params;
  if (!/^[1-9]\d*$/.test(id) || (kind !== "check-in" && kind !== "check-out")) return invalidAttendancePath();
  return handleBffRequest(request, {
    endpoint: `api/attendances/${id}/photos/${kind}`,
    method: "GET",
    queryKeys: [],
    photo: true,
  });
}
