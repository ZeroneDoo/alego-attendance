export type UserRole = "super_admin" | "admin" | "employee";

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    email_verified_at: string | null;
    role: "super_admin" | "admin" | "employee";
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    success: boolean;
    message: string;
    data: {
        user: AuthUser;
        token: string;
    };
}

export interface MeResponse {
    success: boolean;
    message: string;
    data: AuthUser;
}

export interface AuthResponse<T> {
    success: boolean;
    message: string;
    data: T;
}