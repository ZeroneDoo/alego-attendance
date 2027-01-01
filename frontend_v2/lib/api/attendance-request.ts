import { NextResponse, type NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";


export async function attendanceRequest(request: NextRequest, options: Parameters<typeof handleBffRequest>[1], id?: string) {
  const denied = (status: number) => NextResponse.json({ message: "Akses tidak tersedia." },
    { status, headers: { "Cache-Control": "private, no-store" } });
  if (id !== undefined && !/^[1-9]\d*$/.test(id)) return denied(404);
  return handleBffRequest(request, { queryKeys: [], strictFields: true, ...options });
}
