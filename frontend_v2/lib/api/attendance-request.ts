import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";
import { sessionSecret } from "@/lib/identity";
import { handleBffRequest } from "@/lib/api/bff-handler";


export async function attendanceRequest(request: NextRequest, options: Parameters<typeof handleBffRequest>[1], id?: string) {
  const denied = (status: number) => NextResponse.json({ message: "Akses tidak tersedia." },
    { status, headers: { "Cache-Control": "private, no-store" } });
  if (id !== undefined && !/^[1-9]\d*$/.test(id)) return denied(404);
  const token = await getToken({ req: request, secret: sessionSecret() });
  if (!token) return denied(401);
  const personal = options.method === "GET" && options.endpoint !== "api/leaves/preview";
  if (token.role !== "admin" && token.role !== "super_admin" && !(personal && token.role === "employee")) return denied(403);
  return handleBffRequest(request, { queryKeys: [], strictFields: true, ...options });
}
