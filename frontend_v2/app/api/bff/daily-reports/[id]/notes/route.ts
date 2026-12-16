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
    endpoint: `api/daily-reports/${id}/notes`, method: "GET",
    queryKeys: ["page", "per_page"],
  });
}

export async function POST(request: NextRequest, { params }: Context) {
  const { id } = await params;
  if (!/^[1-9]\d{0,17}$/.test(id)) {
    return NextResponse.json({ success: false, message: "ID tidak valid." },
      { status: 404, headers: { "Cache-Control": "private, no-store" } });
  }
  return handleBffRequest(request, {
    endpoint: `api/daily-reports/${id}/notes`, method: "POST",
    queryKeys: [], jsonFields: ["note"],
  });
}
