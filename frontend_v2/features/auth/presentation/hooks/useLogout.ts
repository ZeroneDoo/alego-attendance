
import { useMutation } from "@tanstack/react-query";
import { authService } from "../../data/services/auth.service";

export function useLogout() {
    return useMutation({
        mutationFn: authService.logout,
    });
}
