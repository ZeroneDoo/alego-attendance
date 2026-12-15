
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { divisionRepository } from "../../data/repositories/division.repository";
import { divisionKeys } from "./division.keys";

export function useDeleteDivision() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) =>
            divisionRepository.delete(id),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: divisionKeys.all,
            });
        },
    });
}
