import { sessionSuspended } from "./session-connection";
import { ApiError } from "../types/api-error";

type QueryParams = Record<
    string,
    string | number | boolean | null | undefined
>;

interface RequestOptions extends RequestInit {
    params?: QueryParams;
}

export async function bffRequest<T>(
    endpoint: string,
    options: RequestOptions = {}
): Promise<T> {
    const {
        params,
        headers,
        ...fetchOptions
    } = options;

    const url = new URL(
        endpoint.replace(/^\//, ""),
        `${window.location.origin}/api/bff/`
    );

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                url.searchParams.set(key, String(value));
            }
        });
    }

    if (sessionSuspended()) throw new ApiError("Periksa koneksi Anda.", 503);
    const isFormData = fetchOptions.body instanceof FormData;

    const response = await fetch(url.toString(), {
        ...fetchOptions,
        credentials: "same-origin",
        headers: {
            Accept: "application/json",
            ...(fetchOptions.body && !isFormData
                ? { "Content-Type": "application/json", "Accept": "application/json" }
                : {}),
            ...headers,
        },
    });

    const result = await response.json().catch(() => null);

    if (sessionSuspended()) throw new ApiError("Periksa koneksi Anda.", 503);
    if (endpoint !== "auth/me" && (response.status === 401 || result?.code === "PROFILE_INCOMPLETE")) {
        window.dispatchEvent(new Event("alego:access-changed"));
    }
    if (!response.ok || result?.success === false) {
        const validationErrors =
            result?.errors &&
            typeof result.errors === "object" &&
            !Array.isArray(result.errors)
                ? result.errors as Record<string, string[]>
                : undefined;

        throw new ApiError(
            result?.message || "Terjadi kesalahan pada server",
            response.status,
            validationErrors
        );
    }

    return result as T;
}
