import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string; task: string }> }) {
  const { id, task } = await context.params;
  if (![id, task].every(value => /^[1-9]\d*$/.test(value))) {
    return Response.json({ success: false, message: "ID tidak valid." }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
  }
  return handleBffRequest(request, {
    endpoint: `api/targets/${id}/tasks/${task}/move`, method: "POST",
    strictFields: true, jsonFields: ["revision", "status", "before_id", "after_id"],
  });
}
