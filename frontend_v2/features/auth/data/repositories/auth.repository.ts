
import { authService } from "../services/auth.service";
import type { LoginRequest } from "../types/auth.type";

export const authRepository = {
    login: (data: LoginRequest) =>
        authService.login(data),

    logout: () =>
        authService.logout(),

    me: () =>
        authService.me(),

};
