import {useState} from "react";
import type { LoginRequest } from "../../data/types/auth.type";
import { authRepository } from "../../data/repositories/auth.repository";

export function useLogin() {
    const [isPending,setPending]=useState(false);
    async function mutateAsync(input: LoginRequest) {
        setPending(true);
        try { return await authRepository.login(input); }
        finally { setPending(false); }
    }
    return {isPending,mutateAsync};
}
