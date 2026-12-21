import type { NextRequest } from "next/server";
import { attendanceRequest } from "@/lib/api/attendance-request";

type Context = { params: Promise<{ id: string }> };
const prefix = "api/attendance-corrections/";

export async function GET(request: NextRequest, context: Context) {
  const { id } = await context.params;
  return attendanceRequest(request, { endpoint: prefix + id, method: "GET" },id);
}

export async function PATCH(request: NextRequest, context: Context) {
  const { id } = await context.params;
  return attendanceRequest(request, { endpoint: prefix + id, method: "PATCH",
    jsonFields: ["version","check_in","check_out","remove_checkout","reason"] },id);
}
