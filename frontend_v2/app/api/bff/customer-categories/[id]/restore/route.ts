import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[1-9]\d*$/.test(id)) return Response.json({ success: false, message: "ID tidak valid." },
    { status: 400, headers: { "Cache-Control": "private, no-store" } });
  return handleBffRequest(request, {
    endpoint: `api/customer-categories/${id}/restore`, method: "POST",
    queryKeys: [], strictFields: true, jsonFields: [],
  });
}
