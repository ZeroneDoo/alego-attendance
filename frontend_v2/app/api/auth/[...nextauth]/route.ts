// import { NextRequest, NextResponse } from "next/server";

// const API_URL = process.env.API_URL;

// export async function POST(request: NextRequest) {
//     try {
//         const body = await request.json();

//         const response = await fetch(`${API_URL}/api/login`, {
//             method: "POST",
//             headers: {
//                 Accept: "application/json",
//                 "Content-Type": "application/json",
//             },
//             body: JSON.stringify(body),
//             cache: "no-store",
//         });

//         const result = await response.json();

//         if (!response.ok) {
//             return NextResponse.json(result, {
//                 status: response.status,
//             });
//         }

//         const token = result.data.token;

//         const res = NextResponse.json({
//             success: true,
//             message: result.message,
//             data: {
//                 user: result.data.user,
//             },
//         });

//         res.cookies.set("auth_token", token, {
//             httpOnly: true,
//             secure: process.env.NODE_ENV === "production",
//             sameSite: "lax",
//             path: "/",
//             maxAge: 60 * 60 * 24 * 7,
//         });

//         return res;

//     } catch {
//         return NextResponse.json(
//             {
//                 success: false,
//                 message: "Tidak dapat terhubung ke server",
//             },
//             { status: 500 }
//         );
//     }
// }

import { handlers } from "@/lib/api/auth";

export const { GET, POST } = handlers;