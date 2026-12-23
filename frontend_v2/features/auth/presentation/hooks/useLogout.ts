
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authService } from "../../data/services/auth.service";

export function useLogout() {
    const client = useQueryClient();
    return useMutation({
        mutationFn: authService.logout,
        onSettled: () => client.clear(),
    });
}
