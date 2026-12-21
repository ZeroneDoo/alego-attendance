import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export function POST(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: "api/telemetry/view", method: "POST", queryKeys: [], jsonFields: [], strictFields: true,
  });
}
