
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { employeeRepository } from "../../data/repositories/employee.repository";

export function useArchiveEmployee() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({id,restore}: {id:string;restore:boolean}) => employeeRepository.lifecycle(id,restore),

        retry: false,
        onSettled: () => queryClient.invalidateQueries(),
    });
}
