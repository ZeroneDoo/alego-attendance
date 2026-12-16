
import { NextRequest, NextResponse } from "next/server";
import { getLaravelToken } from "@/lib/api/bff";
import { apiFetch, readApiJson } from "@/lib/api/http";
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
    queryKeys?: readonly string[];
    multipartFields?: readonly string[];
    jsonFields?: readonly string[];
    photo?: boolean;
}

const privateHeaders = { "Cache-Control": "private, no-store" };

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
                { status: 401, headers: privateHeaders }
            );
        }

        // 2. Ambil query parameters
        const params = Object.fromEntries(
            Array.from(request.nextUrl.searchParams).filter(([key]) =>
                !options.queryKeys || options.queryKeys.includes(key))
        );

        // 3. Siapkan request body
        let body: BodyInit | undefined;

        if (options.multipartFields || options.jsonFields) {
            const origin = request.headers.get("origin");
            const site = new URL(process.env.NEXTAUTH_URL || request.nextUrl.origin);
            if (request.headers.get("sec-fetch-site") === "cross-site" || (origin && origin !== site.origin)) {
                throw new ApiError("Asal permintaan tidak diizinkan.", 403);
            }
        }

        if (!["GET", "DELETE"].includes(options.method)) {
            const contentType = request.headers.get("content-type") || "";
            if (options.jsonFields) {
                if (!/^application\/json(?:\s*;|$)/i.test(contentType)) throw new ApiError("Gunakan JSON.", 415);
                const input: unknown = await request.json().catch(() => null);
                if (!input || typeof input !== "object" || Array.isArray(input)) {
                    throw new ApiError("JSON tidak valid.", 400);
                }
                body = JSON.stringify(Object.fromEntries(Object.entries(input)
                    .filter(([key]) => options.jsonFields?.includes(key))));
            } else if (options.multipartFields) {
                if (!/^multipart\/form-data\s*;/i.test(contentType)) {
                    throw new ApiError("Gunakan multipart/form-data.", 415);
                }
                const form = await request.formData().catch(() => null);
                if (!form) throw new ApiError("Formulir tidak valid.", 400);
                for (const key of Array.from(form.keys())) {
                    if (!options.multipartFields.includes(key)) form.delete(key);
                }
                body = form;
            } else if (contentType.includes("multipart/form-data")) {
                body = await request.formData();
            } else if (contentType.includes("application/json")) {
                body = JSON.stringify(await request.json());
            } else {
                body = await request.text();
            }
        }

        // 4. Request ke Laravel
        const response = await apiFetch(
            options.endpoint,
            {
                method: options.method,
                token,
                params,
                body,
                redirect: "error",
            }
        );

        if (options.photo && response.ok) {
            const type = response.headers.get("content-type")?.split(";")[0].trim();
            if (!type || !["image/jpeg", "image/png", "image/webp"].includes(type) || !response.body) {
                throw new ApiError("Respons foto tidak valid.", 502);
            }
            return new NextResponse(response.body, {
                status: response.status,
                headers: { ...privateHeaders, "Content-Type": type, "X-Content-Type-Options": "nosniff" },
            });
        }
        if (response.status === 204) return new NextResponse(null, { status: 204, headers: privateHeaders });
        const result = await readApiJson(response);
        if (!result) throw new ApiError("Respons layanan tidak valid.", 502);
        return NextResponse.json(result, { status: response.status, headers: privateHeaders });

    } catch (error) {
        // 5. Laravel API error
        if (error instanceof ApiError) {
            return NextResponse.json(
                {
                    success: false,
                    message: error.message,
                    errors: error.errors,
                },
                { status: error.status, headers: privateHeaders }
            );
        }

        console.error("[BFF] Permintaan gagal diproses.");

        return NextResponse.json(
            {
                success: false,
                message: "Internal server error",
            },
            { status: 500, headers: privateHeaders }
        );
    }
}
