import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[1-9]\d*$/.test(id)) return Response.json({ success: false, message: "ID tidak valid." },
    { status: 400, headers: { "Cache-Control": "private, no-store" } });
  return handleBffRequest(request, {
    endpoint: `api/customers/${id}`, method: "GET",
    queryKeys: [],
  });
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[1-9]\d*$/.test(id)) return Response.json({ success: false, message: "ID tidak valid." },
    { status: 400, headers: { "Cache-Control": "private, no-store" } });
  return handleBffRequest(request, {
    endpoint: `api/customers/${id}`, method: "PUT",
    queryKeys: [],
    strictFields: true, profileFields: ["name", "category_id", "status", "logo", "pic", "whatsapp", "email",
      "instagram", "tiktok", "facebook", "website", "province", "city", "address", "maps_url", "source", "notes", "confirm_duplicate"],
  });
}
