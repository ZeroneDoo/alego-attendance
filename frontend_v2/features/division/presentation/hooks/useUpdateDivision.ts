
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { divisionRepository } from "../../data/repositories/division.repository";
import type { UpdateDivisionRequest } from "../../data/types/division.type";
import { divisionKeys } from "./division.keys";

interface UpdateDivisionPayload {
    id: string;
    data: UpdateDivisionRequest;
}

export function useUpdateDivision() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: UpdateDivisionPayload) =>
            divisionRepository.update(id, data),

        onSuccess: async (_, variables) => {
            await queryClient.invalidateQueries({
                queryKey: divisionKeys.all,
            });

            await queryClient.invalidateQueries({
                queryKey: divisionKeys.detail(variables.id),
            });
        },
    });
}
