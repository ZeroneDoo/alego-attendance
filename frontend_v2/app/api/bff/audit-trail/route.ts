import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export function GET(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: "api/audit-trail", method: "GET", queryKeys: ["page", "search", "date", "module", "action"],
  });
}
