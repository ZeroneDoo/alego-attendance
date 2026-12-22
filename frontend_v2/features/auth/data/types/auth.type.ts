export interface AuthUser {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    role: string;
    is_active: boolean;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    user: AuthUser;
    token: string;
}

export interface AuthResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export type LoginApiResponse = AuthResponse<LoginResponse>;

export type MeApiResponse = AuthResponse<AuthUser & {
    profile_ready: boolean;
    must_change_password?: boolean;
    can_change_password?: boolean;
    employee?: {
        id?: number;
        employee_code: string | null;
        position: string | null;
        division: { name: string } | null;
    } | null;
}>;
