import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";
import { adminFilters } from "@/app/api/bff/attendances/_shared";

export async function GET(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: "api/attendances/monitoring",
    method: "GET",
    queryKeys: adminFilters,
  });
}
