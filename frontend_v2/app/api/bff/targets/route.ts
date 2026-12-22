import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: `api/targets`, method: "GET",
    queryKeys: ["page", "search", "category_id", "employee_id", "priority", "status", "archived"],
  });
}

export async function POST(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: `api/targets`, method: "POST",
    queryKeys: [],
    strictFields: true, profileFields: ["title", "description", "customer_id", "category_id", "priority",
      "start_date", "end_date", "employee_ids", "cover"],
  });
}
