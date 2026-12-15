
import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest) {
    return handleBffRequest(request, {
        endpoint: "api/employees",
        method: "GET",
    });
}

export async function POST(request: NextRequest) {
    return handleBffRequest(request, {
        endpoint: "api/employees",
        method: "POST",
    });
}
