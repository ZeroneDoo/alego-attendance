import type { NextRequest } from "next/server";
import { leaveRequest, type Context } from "../../_shared";

export async function POST(request: NextRequest, context: Context) {
  const { id } = await context.params;
  return leaveRequest(request, { endpoint: "api/leaves/" + id + "/cancel", method: "POST", jsonFields: ["version","cancellation_reason"] }, id);
}
