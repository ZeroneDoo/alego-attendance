import { NextRequest, NextResponse } from "next/server";
import { getLaravelToken } from "@/lib/api/bff";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/types/api-error";
import { apiRequest } from "@/lib/api/http";

export async function GET(request: NextRequest) {
    try {
        const token = await getLaravelToken(request);

        if (!token) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Unauthenticated",
                },
                { status: 401 }
            );
        }

        const result = await apiRequest<{ success: boolean; data?: { id: number } }>(
            API_ENDPOINTS.auth.me,
            {
                method: "GET",
                token,
            }
        );

        if (!result?.success || !result.data?.id) {
            throw new ApiError("Respons profil tidak valid.", 502);
        }
        return NextResponse.json(result, { headers: { "Cache-Control": "private, no-store" } });

    } catch (error) {
        if (error instanceof ApiError) {
            return NextResponse.json(
                {
                    success: false,
                    message: error.status === 401 || error.status === 403
                        ? "Sesi berakhir atau akses ditolak."
                        : "Data akun gagal dimuat.",
                },
                { status: error.status }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: "Internal server error",
            },
            { status: 500 }
        );
    }
}
