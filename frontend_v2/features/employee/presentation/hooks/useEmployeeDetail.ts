
import { useQuery } from "@tanstack/react-query";
import { employeeKeys } from "./employee.keys";
import { employeeRepository } from "../../data/repositories/employee.repository";

export function useEmployeeDetail(id?: string) {
    return useQuery({
        queryKey: employeeKeys.detail(id ?? ""),
        queryFn: () => employeeRepository.getById(id!),
        enabled: Boolean(id),
    });
}
