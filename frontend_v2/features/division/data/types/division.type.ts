export interface Division {
    id: string;
    name: string;
    description: string | null;
    is_active: boolean;
    created_at: string;
    updated_at?: string;
}

export interface CreateDivisionRequest {
    name: string;
    description?: string | null;
    is_active: boolean;
}

export interface UpdateDivisionRequest {
    name: string;
    description?: string | null;
    is_active: boolean;
}

export type DivisionStatus = "all" | "active" | "inactive";

export interface DivisionQueryParams {
    [key: string]: string | number | boolean | null | undefined;
    search?: string;
    status?: DivisionStatus;
    page?: number;
    per_page?: number;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}
