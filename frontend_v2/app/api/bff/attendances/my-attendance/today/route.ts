import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: "api/attendances/my-attendance/today",
    method: "GET",
    queryKeys: [],
  });
}
