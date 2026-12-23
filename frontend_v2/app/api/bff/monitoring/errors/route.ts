import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export function GET(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: "api/monitoring/errors", method: "GET", queryKeys: ["from", "to", "interval", "page"],
  });
}
