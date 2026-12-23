import { handleBffRequest } from "@/lib/api/bff-handler";
import { NextResponse, type NextRequest } from "next/server";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Context) {
  const { id } = await params;
  if (!/^[1-9]\d{0,17}$/.test(id)) {
    return NextResponse.json({ success: false, message: "ID tidak valid." },
      { status: 404, headers: { "Cache-Control": "private, no-store" } });
  }
  return handleBffRequest(request, {
    endpoint: `api/my/daily-reports/${id}`, method: "GET",
    queryKeys: [],
  });
}

export async function PUT(request: NextRequest, { params }: Context) {
  const { id } = await params;
  if (!/^[1-9]\d{0,17}$/.test(id)) {
    return NextResponse.json({ success: false, message: "ID tidak valid." },
      { status: 404, headers: { "Cache-Control": "private, no-store" } });
  }
  return handleBffRequest(request, {
    endpoint: `api/my/daily-reports/${id}`, method: "PUT",
    queryKeys: [], jsonFields: ["title", "description"],
  });
}
