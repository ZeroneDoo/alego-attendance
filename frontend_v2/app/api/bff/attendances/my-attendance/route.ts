import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";
import { personalFilters } from "@/app/api/bff/attendances/_shared";

export async function GET(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: "api/attendances/my-attendance",
    method: "GET",
    queryKeys: personalFilters,
  });
}
