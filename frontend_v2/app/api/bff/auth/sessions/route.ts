import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export function GET(request: NextRequest) {
  return handleBffRequest(request, { endpoint: "api/auth/sessions", method: "GET", queryKeys: [] });
}

export function POST(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: "api/auth/sessions", method: "POST", queryKeys: [], strictFields: true, jsonFields: ["target"],
  });
}
