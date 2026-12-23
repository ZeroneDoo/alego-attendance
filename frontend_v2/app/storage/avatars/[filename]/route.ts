import { NextRequest } from "next/server";
import { getLaravelToken } from "@/lib/api/bff";
import { apiFetch } from "@/lib/api/http";

export async function GET(request: NextRequest, context: { params: Promise<{ filename: string }> }) {
    const { filename } = await context.params;
    if (!/^[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(filename)) {
        return new Response(null, { status: 404 });
    }

    const token = await getLaravelToken(request);
    if (!token) return new Response(null, { status: 401 });

    try {
        const account = await apiFetch("api/auth/me", { token, redirect: "error" });
        const profile = await account.json();
        if (!account.ok || !profile?.success || !profile.data?.id) {
            return new Response(null, { status: account.ok ? 502 : account.status });
        }

        const image = await apiFetch(`storage/avatars/${filename}`, { redirect: "error" });
        const type = image.headers.get("content-type") ?? "";
        if (!image.ok || !/^image\/(jpeg|png|webp)$/.test(type)) {
            await image.arrayBuffer();
            return new Response(null, { status: 404 });
        }
        return new Response(image.body, {
            headers: {
                "Content-Type": type,
                "Cache-Control": "private, no-store",
                "X-Content-Type-Options": "nosniff",
            },
        });
    } catch {
        return new Response(null, { status: 502 });
    }
}
