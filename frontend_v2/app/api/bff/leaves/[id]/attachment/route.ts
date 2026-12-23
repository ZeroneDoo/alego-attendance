import type { NextRequest } from "next/server";
import { leaveRequest, type Context } from "../../_shared";

export async function GET(request: NextRequest, context: Context) {
  const { id } = await context.params;
  return leaveRequest(request, { endpoint: "api/leaves/" + id + "/attachment", method: "GET", leaveAttachment: true }, id);
}
