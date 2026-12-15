
import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

interface RouteContext {
    params: Promise<{
        id: string;
    }>;
}

export async function GET(
    request: NextRequest,
    context: RouteContext
) {
    const { id } = await context.params;

    return handleBffRequest(request, {
        endpoint: `api/divisions/${id}`,
        method: "GET",
    });
}

export async function PUT(
    request: NextRequest,
    context: RouteContext
) {
    const { id } = await context.params;

    return handleBffRequest(request, {
        endpoint: `api/divisions/${id}`,
        method: "PUT",
    });
}

export async function PATCH(
    request: NextRequest,
    context: RouteContext
) {
    const { id } = await context.params;

    return handleBffRequest(request, {
        endpoint: `api/divisions/${id}`,
        method: "PATCH",
    });
}

export async function DELETE(
    request: NextRequest,
    context: RouteContext
) {
    const { id } = await context.params;

    return handleBffRequest(request, {
        endpoint: `api/divisions/${id}`,
        method: "DELETE",
    });
}
