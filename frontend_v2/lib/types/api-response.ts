export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    errors?: Record<string, string[]>;
}

export type QueryParams = Record<
    string,
    string | number | boolean | null | undefined
>;