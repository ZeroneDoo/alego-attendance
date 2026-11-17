
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { employeeRepository } from "../../data/repositories/employee.repository";
import type { UpdateEmployeeRequest } from "../../data/types/employee.type";
import { employeeKeys } from "./employee.keys";

interface UpdateEmployeePayload {
    id: string;
    data: UpdateEmployeeRequest;
}

export function useUpdateEmployee() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: UpdateEmployeePayload) =>
            employeeRepository.update(id, data),

        onSuccess: async (_, variables) => {
            await queryClient.invalidateQueries({
                queryKey: employeeKeys.all,
            });

            await queryClient.invalidateQueries({
                queryKey: employeeKeys.detail(variables.id),
            });
        },
    });
}
