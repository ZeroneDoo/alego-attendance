
import "server-only";

import { getToken } from "next-auth/jwt";
import { NextRequest } from "next/server";

export async function getLaravelToken(
    request: NextRequest
): Promise<string | null> {
    const token = await getToken({
        req: request,
        secret: process.env.NEXTAUTH_SECRET,
        // secureCookie: process.env.NODE_ENV === "production",
    });

    if (!token?.laravelAccessToken) {
        return null;
    }

    return token.laravelAccessToken as string;
}
