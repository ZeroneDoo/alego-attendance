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

        const result = await apiRequest(
            API_ENDPOINTS.auth.me,
            {
                method: "GET",
                token,
            }
        );

        return NextResponse.json(result);

    } catch (error) {
        if (error instanceof ApiError) {
            return NextResponse.json(
                {
                    success: false,
                    message: error.message,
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