import { handleBffRequest } from "@/lib/api/bff-handler";
import { type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: `api/daily-reports`, method: "GET",
    queryKeys: ["page", "per_page", "date", "employee_id", "division_id", "account_status"],
  });
}
