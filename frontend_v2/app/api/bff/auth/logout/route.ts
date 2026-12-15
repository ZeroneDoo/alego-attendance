
import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function POST(request: NextRequest) {
    return handleBffRequest(request, {
        endpoint: "api/auth/logout",
        method: "POST",
    });
}
