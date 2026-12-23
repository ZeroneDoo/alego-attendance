import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (![id].every(value => /^[1-9]\d*$/.test(value))) {
    return Response.json({ success: false, message: "ID tidak valid." }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
  }
  return handleBffRequest(request, {
    endpoint: `api/targets/${id}/trash`, method: "GET",
    queryKeys: ["page"],
  });
}
