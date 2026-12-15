
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { divisionRepository } from "../../data/repositories/division.repository";
import type { CreateDivisionRequest } from "../../data/types/division.type";
import { divisionKeys } from "./division.keys";

export function useCreateDivision() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: CreateDivisionRequest) =>
            divisionRepository.create(data),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: divisionKeys.all,
            });
        },
    });
}
