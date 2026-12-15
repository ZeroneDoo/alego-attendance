import { LogOut } from "lucide-react";
import { authService } from "../services/auth.service";
import { LoginRequest } from "../types/auth.type";

export const authRepository = {
    login: (data: LoginRequest) =>
        authService.login(data),

    getMe: () =>
        authService.getMe(),

    LogOut: () =>
        authService.logout(),
};