
import { NextRequest, NextResponse } from "next/server";
import { getLaravelToken } from "@/lib/api/bff";
import { apiRequest } from "@/lib/api/http";
import { ApiError } from "@/lib/types/api-error";

type HttpMethod =
    | "GET"
    | "POST"
    | "PUT"
    | "PATCH"
    | "DELETE";

interface BffOptions {
    endpoint: string;
    method: HttpMethod;
}

export async function handleBffRequest(
    request: NextRequest,
    options: BffOptions
) {
    try {
        // 1. Ambil token Sanctum dari session NextAuth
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

        // 2. Ambil query parameters
        const params = Object.fromEntries(
            request.nextUrl.searchParams.entries()
        );

        // 3. Siapkan request body
        let body: BodyInit | undefined;

        if (
            !["GET", "DELETE"].includes(options.method)
        ) {
            const contentType =
                request.headers.get("content-type") || "";

            if (contentType.includes("multipart/form-data")) {
                body = await request.formData();
            } else if (contentType.includes("application/json")) {
                body = JSON.stringify(await request.json());
            } else {
                body = await request.text();
            }
        }

        // 4. Request ke Laravel
        const result = await apiRequest(
            options.endpoint,
            {
                method: options.method,
                token,
                params,
                body,
            }
        );

        return NextResponse.json(result);

    } catch (error) {
        // 5. Laravel API error
        if (error instanceof ApiError) {
            return NextResponse.json(
                {
                    success: false,
                    message: error.message,
                    errors: error.errors,
                },
                { status: error.status }
            );
        }

        console.error("[BFF ERROR]", error);

        return NextResponse.json(
            {
                success: false,
                message: "Internal server error",
            },
            { status: 500 }
        );
    }
}
