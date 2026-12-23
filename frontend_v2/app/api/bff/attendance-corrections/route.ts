import type { NextRequest } from "next/server";
import { attendanceRequest } from "@/lib/api/attendance-request";

const endpoint = "api/attendance-corrections";

export function GET(request: NextRequest) {
  return attendanceRequest(request, { endpoint, method: "GET", queryKeys: ["page","date","search","division_id","action"] });
}

export function POST(request: NextRequest) {
  return attendanceRequest(request, { endpoint, method: "POST", jsonFields: ["employee_id","date","check_in","check_out","reason"] });
}
