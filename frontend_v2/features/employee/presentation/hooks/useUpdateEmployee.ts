
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { employeeRepository } from "../../data/repositories/employee.repository";
import type { UpdateEmployeeRequest } from "../../data/types/employee.type";

interface UpdateEmployeePayload {
    id: string;
    data: UpdateEmployeeRequest;
}

export function useUpdateEmployee() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: UpdateEmployeePayload) =>
            employeeRepository.update(id, data),

        retry: false,
        onSettled: () => queryClient.invalidateQueries(),
    });
}
