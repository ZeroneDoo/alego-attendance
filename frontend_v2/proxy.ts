
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl;

    if (pathname === "/imgs/icon.png") return NextResponse.next();

    const token = await getToken({
        req: request,
        secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
    });

    const isAuthenticated = !!token?.sid && token.deadline * 1000 > Date.now();
    const isLoginPage = pathname === "/login";

    // User belum login
    if (!isAuthenticated && !isLoginPage) {
        const loginUrl = new URL("/login", process.env.NEXTAUTH_URL || request.url);

        if(token)loginUrl.searchParams.set("error","SessionRequired");
        // Simpan halaman yang ingin diakses
        loginUrl.searchParams.set(
            "callbackUrl",
            `${pathname}${search}`
        );

        return NextResponse.redirect(loginUrl);
    }

    // User sudah login, tidak perlu kembali ke login
    if (isAuthenticated && isLoginPage) {
        return NextResponse.redirect(
            new URL("/dashboard", process.env.NEXTAUTH_URL || request.url)
        );
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/((?!api|_next/static|_next/image|favicon.ico).*)",
    ],
};
