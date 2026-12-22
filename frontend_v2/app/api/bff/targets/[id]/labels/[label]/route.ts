import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string; label: string }> }) {
  const { id, label } = await context.params;
  if (![id, label].every(value => /^[1-9]\d*$/.test(value))) {
    return Response.json({ success: false, message: "ID tidak valid." }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
  }
  return handleBffRequest(request, {
    endpoint: `api/targets/${id}/labels/${label}`, method: "PATCH",
    strictFields: true, jsonFields: ["revision", "name", "color"],
  });
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string; label: string }> }) {
  const { id, label } = await context.params;
  if (![id, label].every(value => /^[1-9]\d*$/.test(value))) {
    return Response.json({ success: false, message: "ID tidak valid." }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
  }
  return handleBffRequest(request, {
    endpoint: `api/targets/${id}/labels/${label}`, method: "DELETE",
    strictFields: true, jsonFields: ["revision"],
  });
}
