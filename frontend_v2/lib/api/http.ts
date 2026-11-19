
// import "server-only";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export class ApiError extends Error {
    status: number;
    errors?: Record<string, string[]>;

    constructor(
        message: string,
        status: number,
        errors?: Record<string, string[]>
    ) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.errors = errors;
    }
}

type QueryParams = Record<
    string,
    string | number | boolean | null | undefined
>;

interface RequestOptions extends RequestInit {
    params?: QueryParams;
}

export async function apiRequest<T>(
    endpoint: string,
    options: RequestOptions = {}
): Promise<T> {
    if (!API_URL) {
        throw new Error("NEXT_PUBLIC_API_URL belum dikonfigurasi");
    }

    const { params, headers, ...fetchOptions } = options;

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

    const response = await fetch(url.toString(), {
        ...fetchOptions,
        headers: {
            Accept: "application/json",
            ...(fetchOptions.body instanceof FormData
                ? {}
                : { "Content-Type": "application/json" }),
            ...headers,
        },
        credentials: "include",
    });

    const result = await response.json().catch(() => null);

    if (!response.ok || result?.success === false) {
        const validationErrors =
            result?.data &&
            typeof result.data === "object" &&
            !Array.isArray(result.data)
                ? result.data as Record<string, string[]>
                : undefined;

        const validationMessages = validationErrors
            ? Object.entries(validationErrors)
                .flatMap(([field, messages]) =>
                    Array.isArray(messages)
                        ? messages.map(message => `${field}: ${message}`)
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
