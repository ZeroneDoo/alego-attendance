import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[1-9]\d*$/.test(id)) return Response.json({ success: false, message: "ID tidak valid." },
    { status: 400, headers: { "Cache-Control": "private, no-store" } });
  return handleBffRequest(request, {
    endpoint: `api/targets/${id}`, method: "GET",
    queryKeys: [],
  });
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[1-9]\d*$/.test(id)) return Response.json({ success: false, message: "ID tidak valid." },
    { status: 400, headers: { "Cache-Control": "private, no-store" } });
  return handleBffRequest(request, {
    endpoint: `api/targets/${id}`, method: "PUT",
    queryKeys: [],
    strictFields: true, profileFields: ["title", "description", "customer_id", "category_id", "priority",
      "start_date", "end_date", "employee_ids", "cover", "revision"],
  });
}
