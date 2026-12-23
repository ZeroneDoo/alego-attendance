import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[1-9]\d*$/.test(id)) return Response.json({ success: false, message: "ID tidak valid." },
    { status: 400, headers: { "Cache-Control": "private, no-store" } });
  return handleBffRequest(request, {
    endpoint: `api/customers/${id}/logo`, method: "GET",
    queryKeys: [], photo: true,
  });
}
