
import { apiRequest } from "@/lib/api/http";
import type { LoginRequest, LoginResponse } from "../types/auth.type";

const PATH = '/auth'

export const authService = {
    login: (data: LoginRequest) =>
        apiRequest<LoginResponse>(
            `${PATH}/login`,
            {
                method: "POST",
                body: JSON.stringify(data),
            }
        ),

    logout: () =>
        apiRequest(
            `${PATH}/logout`,
            {
                method: "POST",
            }
        ),

    me: () =>
        apiRequest(
            `${PATH}/me`,
            {
                method: "GET",
            }
        ),
};
