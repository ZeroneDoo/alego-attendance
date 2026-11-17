
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateEmployeeRequest } from "../../data/types/employee.type";
import { employeeKeys } from "./employee.keys";
import { employeeRepository } from "../../data/repositories/employee.repository";

export function useCreateEmployee() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: CreateEmployeeRequest) =>
            employeeRepository.create(data),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: employeeKeys.all,
            });
        },
    });
}
