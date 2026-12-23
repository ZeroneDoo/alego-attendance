
import "server-only";
import { ApiError } from "../types/api-error";

const API_URL = process.env.LARAVEL_API_URL;

type QueryParams = Record<
    string,
    string | number | boolean | null | undefined
>;

interface RequestOptions extends RequestInit {
    params?: QueryParams;
    token?: string
}

export async function apiRequest<T>(
    endpoint: string,
    options: RequestOptions = {}
): Promise<T> {
    return readApiJson<T>(await apiFetch(endpoint, options));
}

export async function apiFetch(endpoint: string, options: RequestOptions): Promise<Response> {
    if (!API_URL) {
        throw new Error("LARAVEL_API_URL belum dikonfigurasi");
    }

    const { params, token, headers, ...fetchOptions } = options;

    const url = new URL(
        `${API_URL.replace(/\/$/, "")}/${endpoint.replace(/^\//, "")}`
    );

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                url.searchParams.set(key, String(value));
            }
        });
    }

    const isFormData = fetchOptions.body instanceof FormData;

    const response = await fetch(url.toString(), {
        ...fetchOptions,
        cache: "no-store",
        headers: {
            Accept: "application/json",

            ...(fetchOptions.body && !isFormData
                ? {"Content-Type": "application/json"}
                : {}),

            ...(token
                ? { Authorization: `Bearer ${token}` }
                : {}),

            ...headers,
        },
    }).catch((error: unknown) => {
        if (!(error instanceof TypeError)) throw error;
        throw new ApiError("Layanan aplikasi tidak dapat dihubungi.", 502);
    });

    return response;
}

export async function readApiJson<T>(response: Response): Promise<T> {
    if (response.status >= 500) {
        throw new ApiError("Layanan aplikasi mengalami gangguan.", response.status);
    }

    const result = await response.json().catch(() => null);
    if (!response.ok || result?.success === false) {
        const fields = result?.errors ?? (response.status === 422 ? result?.data : undefined);
        const validationErrors = fields && typeof fields === "object" && !Array.isArray(fields)
            && Object.values(fields).every(messages => Array.isArray(messages)
                && messages.every(message => typeof message === "string"))
            ? fields as Record<string, string[]> : undefined;

        const validationMessages = validationErrors
            ? Object.entries(validationErrors).flatMap(
                ([field, messages]) =>
                    Array.isArray(messages)
                        ? messages.map(
                            (message) => `${field}: ${message}`
                        )
                        : []
            )
            : [];

        const message = validationMessages.length > 0
            ? validationMessages.join("\n")
            : result?.message || "Terjadi kesalahan pada server";

        throw new ApiError(
            message,
            response.status,
            validationErrors
        );
    }

    return result as T;
}
