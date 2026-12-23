import { handleBffRequest } from "@/lib/api/bff-handler";
import { NextResponse, type NextRequest } from "next/server";

type Context = { params: Promise<{ id: string; noteId: string }> };

export async function PUT(request: NextRequest, { params }: Context) {
  const { id, noteId } = await params;
  if (!/^[1-9]\d{0,17}$/.test(id) || !/^[1-9]\d{0,17}$/.test(noteId)) {
    return NextResponse.json({ success: false, message: "ID tidak valid." },
      { status: 404, headers: { "Cache-Control": "private, no-store" } });
  }
  return handleBffRequest(request, {
    endpoint: `api/daily-reports/${id}/notes/${noteId}`, method: "PUT",
    queryKeys: [], jsonFields: ["note"],
  });
}

export async function DELETE(request: NextRequest, { params }: Context) {
  const { id, noteId } = await params;
  if (!/^[1-9]\d{0,17}$/.test(id) || !/^[1-9]\d{0,17}$/.test(noteId)) {
    return NextResponse.json({ success: false, message: "ID tidak valid." },
      { status: 404, headers: { "Cache-Control": "private, no-store" } });
  }
  return handleBffRequest(request, {
    endpoint: `api/daily-reports/${id}/notes/${noteId}`, method: "DELETE",
    queryKeys: [], jsonFields: [],
  });
}
