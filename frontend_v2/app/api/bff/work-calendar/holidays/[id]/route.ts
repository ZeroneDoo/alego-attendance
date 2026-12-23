import { type NextRequest, NextResponse } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[1-9]\d*$/.test(id)) return NextResponse.json({ message: "ID tidak valid." }, { status: 400 });
  return handleBffRequest(request, { endpoint: "api/work-calendar/holidays/" + id, method: "PATCH", queryKeys: [] });
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[1-9]\d*$/.test(id)) return NextResponse.json({ message: "ID tidak valid." }, { status: 400 });
  return handleBffRequest(request, { endpoint: "api/work-calendar/holidays/" + id, method: "DELETE", queryKeys: [] });
}
