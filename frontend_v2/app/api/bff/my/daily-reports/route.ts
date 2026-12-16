import { handleBffRequest } from "@/lib/api/bff-handler";
import { type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: `api/my/daily-reports`, method: "GET",
    queryKeys: ["page", "per_page", "date"],
  });
}

export async function POST(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: `api/my/daily-reports`, method: "POST",
    queryKeys: [], jsonFields: ["title", "description"],
  });
}
