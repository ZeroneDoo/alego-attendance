import "server-only";

import { getToken } from "next-auth/jwt";
import { NextRequest } from "next/server";

export async function getLaravelToken(
    request: NextRequest
): Promise<string | null> {
    const token = await getToken({
        req: request,
        secret: process.env.AUTH_SECRET,
    });

    return (token?.laravelAccessToken as string) ?? null;
}