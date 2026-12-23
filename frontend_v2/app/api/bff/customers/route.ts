import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: `api/customers`, method: "GET",
    queryKeys: ["page", "search", "category_id", "status", "source", "archived"],
  });
}

export async function POST(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: `api/customers`, method: "POST",
    queryKeys: [],
    strictFields: true, profileFields: ["name", "category_id", "status", "logo", "pic", "whatsapp", "email",
      "instagram", "tiktok", "facebook", "website", "province", "city", "address", "maps_url", "source", "notes", "confirm_duplicate"],
  });
}
