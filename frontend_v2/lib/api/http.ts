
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
    });

    const result = await response.json().catch(() => null);

    if (!response.ok || result?.success === false) {
        const validationErrors =
            result?.errors &&
            typeof result.errors === "object" &&
            !Array.isArray(result.errors)
                ? result.errors as Record<string, string[]>
                : undefined;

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
