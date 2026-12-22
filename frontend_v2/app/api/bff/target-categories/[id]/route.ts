import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[1-9]\d*$/.test(id)) return Response.json({ success: false, message: "ID tidak valid." },
    { status: 400, headers: { "Cache-Control": "private, no-store" } });
  return handleBffRequest(request, {
    endpoint: `api/target-categories/${id}`, method: "PUT",
    queryKeys: [], strictFields: true, jsonFields: ["name", "color", "icon"],
  });
}
