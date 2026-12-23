import { type NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest) {
  return handleBffRequest(request, { endpoint: "api/work-calendar/weekly", method: "GET", queryKeys: [] });
}

export async function PUT(request: NextRequest) {
  return handleBffRequest(request, { endpoint: "api/work-calendar/weekly", method: "PUT", queryKeys: [] });
}
