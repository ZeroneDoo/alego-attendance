import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string; task: string }> }) {
  const { id, task } = await context.params;
  if (![id, task].every(value => /^[1-9]\d*$/.test(value))) {
    return Response.json({ success: false, message: "ID tidak valid." }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
  }
  return handleBffRequest(request, {
    endpoint: `api/targets/${id}/tasks/${task}`, method: "GET",
    queryKeys: [],
  });
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string; task: string }> }) {
  const { id, task } = await context.params;
  if (![id, task].every(value => /^[1-9]\d*$/.test(value))) {
    return Response.json({ success: false, message: "ID tidak valid." }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
  }
  return handleBffRequest(request, {
    endpoint: `api/targets/${id}/tasks/${task}`, method: "PATCH",
    strictFields: true, jsonFields: ["revision", "title", "description", "priority", "start_date", "due_date", "assignee_ids", "label_ids"],
  });
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string; task: string }> }) {
  const { id, task } = await context.params;
  if (![id, task].every(value => /^[1-9]\d*$/.test(value))) {
    return Response.json({ success: false, message: "ID tidak valid." }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
  }
  return handleBffRequest(request, {
    endpoint: `api/targets/${id}/tasks/${task}`, method: "DELETE",
    strictFields: true, jsonFields: ["revision"],
  });
}
