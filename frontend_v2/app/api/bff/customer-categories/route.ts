import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: `api/customer-categories`, method: "GET",
    queryKeys: [],
  });
}

export async function POST(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: `api/customer-categories`, method: "POST",
    queryKeys: [], strictFields: true, jsonFields: ["name", "description"],
  });
}
