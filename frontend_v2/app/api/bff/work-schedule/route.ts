import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

const endpoint = "api/work-schedule";

export function GET(request: NextRequest) {
  return handleBffRequest(request, { endpoint, method: "GET", queryKeys: [] });
}

export function PUT(request: NextRequest) {
  return handleBffRequest(request, { endpoint, method: "PUT", queryKeys: [] });
}
