
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { employeeRepository } from "../../data/repositories/employee.repository";
import { employeeKeys } from "./employee.keys";

export function useDeleteEmployee() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) =>
            employeeRepository.delete(id),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: employeeKeys.all,
            });
        },
    });
}
