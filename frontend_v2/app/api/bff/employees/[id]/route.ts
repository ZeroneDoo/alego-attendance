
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
        endpoint: `api/employees/${id}`,
        method: "GET",
    });
}

export async function PUT(
    request: NextRequest,
    context: RouteContext
) {
    const { id } = await context.params;

    return handleBffRequest(request, {
        endpoint: `api/employees/${id}`,
        method: "PUT",
    });
}

export async function PATCH(
    request: NextRequest,
    context: RouteContext
) {
    const { id } = await context.params;

    return handleBffRequest(request, {
        endpoint: `api/employees/${id}`,
        method: "PATCH",
    });
}

export async function DELETE(
    request: NextRequest,
    context: RouteContext
) {
    const { id } = await context.params;

    return handleBffRequest(request, {
        endpoint: `api/employees/${id}`,
        method: "DELETE",
    });
}
