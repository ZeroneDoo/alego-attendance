import type { NextRequest } from "next/server";
import { leaveRequest, fields, type Context } from "../_shared";

export async function GET(request: NextRequest, context: Context) {
  const { id } = await context.params;
  return leaveRequest(request, { endpoint: "api/leaves/" + id, method: "GET" }, id);
}

export async function PUT(request: NextRequest, context: Context) {
  const { id } = await context.params;
  return leaveRequest(request, { endpoint: "api/leaves/" + id, method: "PUT", profileFields: [...fields, "version", "change_reason"] }, id);
}
