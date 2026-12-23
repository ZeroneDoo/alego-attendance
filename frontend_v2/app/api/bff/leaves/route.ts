import type { NextRequest } from "next/server";
import { leaveRequest, fields } from "./_shared";

export async function GET(request: NextRequest) {
  return leaveRequest(request, { endpoint: "api/leaves", method: "GET", queryKeys: ["page","search","category","division_id","date","status"] });
}

export async function POST(request: NextRequest) {
  return leaveRequest(request, { endpoint: "api/leaves", method: "POST", profileFields: [...fields, "employee_id"] });
}
