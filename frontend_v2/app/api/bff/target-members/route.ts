import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: `api/target-members`, method: "GET",
    queryKeys: ["page", "search"],
  });
}
