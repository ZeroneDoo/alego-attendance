import { useMutation } from "@tanstack/react-query";
import type { LoginRequest } from "../../data/types/auth.type";
import { authRepository } from "../../data/repositories/auth.repository";

export function useLogin() {
    return useMutation({
        mutationFn: (data: LoginRequest) => authRepository.login(data),
    })
}
