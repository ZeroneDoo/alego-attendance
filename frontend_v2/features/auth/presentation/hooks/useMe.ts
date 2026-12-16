import { createContext } from "react";
import type { MeApiResponse } from "../../data/types/auth.type";
import { useQuery } from "@tanstack/react-query";
import { authRepository } from "../../data/repositories/auth.repository";
import { ApiError } from "@/lib/types/api-error";

export const CurrentUser = createContext<MeApiResponse["data"] | null>(null);

export function useMe() {
    return useQuery({
        queryKey: ["auth", "me"],
        queryFn: async () => {
            const { data } = await authRepository.getMe();
            if (!data?.is_active || !["admin", "super_admin", "employee"].includes(data.role)) {
                throw new ApiError("Akses ditolak", 403);
            }
            return data;
        },
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: true,
        retry: false,
    });
}
