
import { unstable_rethrow } from "next/navigation";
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
    leaveAttachment?: boolean;
    activityAttachment?: boolean;
    profileFields?: readonly string[];
    strictFields?: boolean;
}

const privateHeaders = { "Cache-Control": "private, no-store" };

export async function handleBffRequest(
    request: NextRequest,
    options: BffOptions
) {
    try {
        // 1. Ambil token Sanctum dari session NextAuth
        const token = await getLaravelToken(request, options);

        if (!token) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Unauthenticated",
                },
                { status: 401, headers: privateHeaders }
            );
        }

        if (options.profileFields) {
            options = request.headers.get("content-type")?.includes("multipart/form-data")
                ? { ...options, multipartFields: options.profileFields }
                : { ...options, jsonFields: options.profileFields };
        }
        // 2. Ambil query parameters
        const params = Object.fromEntries(
            Array.from(request.nextUrl.searchParams).filter(([key]) =>
                !options.queryKeys || options.queryKeys.includes(key))
        );

        // 3. Siapkan request body
        let body: BodyInit | undefined;

        if (options.method !== "GET") {
            const origin = request.headers.get("origin");
            const site = new URL(process.env.NEXTAUTH_URL || request.nextUrl.origin);
            if (request.headers.get("sec-fetch-site") === "cross-site" || (origin && origin !== site.origin)) {
                throw new ApiError("Asal permintaan tidak diizinkan.", 403);
            }
        }

        if (options.method !== "GET" && (options.method !== "DELETE" || options.jsonFields)) {
            const contentType = request.headers.get("content-type") || "";
            if (options.jsonFields) {
                if (!/^application\/json(?:\s*;|$)/i.test(contentType)) throw new ApiError("Gunakan JSON.", 415);
                const input: unknown = await request.json().catch(() => null);
                if (!input || typeof input !== "object" || Array.isArray(input)) {
                    throw new ApiError("JSON tidak valid.", 400);
                }
                if (options.strictFields && Object.keys(input).some(k=>!options.jsonFields?.includes(k))) throw new ApiError("Bidang tidak diizinkan.",422);
                body = JSON.stringify(Object.fromEntries(Object.entries(input)
                    .filter(([key]) => options.jsonFields?.includes(key))));
            } else if (options.multipartFields) {
                if (!/^multipart\/form-data\s*;/i.test(contentType)) {
                    throw new ApiError("Gunakan multipart/form-data.", 415);
                }
                const form = await request.formData().catch(() => null);
                if (!form) throw new ApiError("Formulir tidak valid.", 400);
                for (const key of Array.from(form.keys())) {
                    if (options.strictFields && !options.multipartFields.includes(key)) throw new ApiError("Bidang tidak diizinkan.",422);
                    if (!options.multipartFields.includes(key)) form.delete(key);
                }
                if (options.profileFields && options.method !== "POST") {
                    form.set("_method", options.method);
                    options = {...options,method:"POST"};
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

        if ((options.leaveAttachment || options.activityAttachment) && response.ok) {
            const type = response.headers.get("content-type")?.split(";")[0];
            const ext = type === "application/pdf" ? "pdf" : type === "image/jpeg" ? "jpg" : type === "image/png" ? "png"
                : options.activityAttachment && type === "image/webp" ? "webp" : null;
            if (!ext || !response.body) throw new ApiError("Lampiran tidak valid.", 502);
            return new NextResponse(response.body, { headers: {
                ...privateHeaders, "Content-Type": type!, "X-Content-Type-Options": "nosniff",
                "Content-Disposition": (options.activityAttachment && request.nextUrl.searchParams.get("preview")==="1"
                    ? "inline" : "attachment") + "; filename=lampiran." + ext,
                ...(options.activityAttachment ? {"Content-Security-Policy":"sandbox; default-src 'none'"} : {}),
            } });
        }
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
        unstable_rethrow(error);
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
