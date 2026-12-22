import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (![id].every(value => /^[1-9]\d*$/.test(value))) {
    return Response.json({ success: false, message: "ID tidak valid." }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
  }
  return handleBffRequest(request, {
    endpoint: `api/targets/${id}/tasks`, method: "GET",
    queryKeys: ["page"],
  });
}

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (![id].every(value => /^[1-9]\d*$/.test(value))) {
    return Response.json({ success: false, message: "ID tidak valid." }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
  }
  return handleBffRequest(request, {
    endpoint: `api/targets/${id}/tasks`, method: "POST",
    strictFields: true, jsonFields: ["revision", "title", "description", "priority", "start_date", "due_date", "assignee_ids", "label_ids", "parent_id"],
  });
}
