import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: "api/employees", method: "GET", queryKeys: ["page","per_page","division_id","search","role","status","archived","operational"],
  });
}

export async function POST(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: "api/employees", method: "POST", queryKeys: [],
    strictFields: true, profileFields: ["name","email","role","is_active","position","phone","division_id","join_date","avatar"],
  });
}
