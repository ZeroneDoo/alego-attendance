import type { NextRequest } from "next/server";
import { leaveRequest } from "../_shared";

export async function GET(request: NextRequest) {
  return leaveRequest(request, { endpoint: "api/leaves/preview", method: "GET", queryKeys: ["start_date","end_date"] });
}
