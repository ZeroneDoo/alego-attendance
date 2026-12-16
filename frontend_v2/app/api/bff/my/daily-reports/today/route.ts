import { handleBffRequest } from "@/lib/api/bff-handler";
import { type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: `api/my/daily-reports/today`, method: "GET",
    queryKeys: [],
  });
}
