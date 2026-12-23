import { type NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest) {
  return handleBffRequest(request, { endpoint: "api/work-calendar/holidays", method: "GET", queryKeys: ["year"] });
}

export async function POST(request: NextRequest) {
  return handleBffRequest(request, { endpoint: "api/work-calendar/holidays", method: "POST", queryKeys: [] });
}
