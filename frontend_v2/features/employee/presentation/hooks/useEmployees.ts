import { useInfiniteQuery } from "@tanstack/react-query";
import type { EmployeeQueryParams } from "../../data/types/employee.type";
import { employeeKeys } from "./employee.keys";
import { employeeRepository } from "../../data/repositories/employee.repository";

export function useEmployees(params: EmployeeQueryParams) {
    return useInfiniteQuery({
        queryKey: employeeKeys.list(params),

        initialPageParam: params.page ?? 1,

        queryFn: ({ pageParam }) =>
            employeeRepository.getAll({
                ...params,
                page: pageParam,
                per_page: params.per_page ?? 10,
            }),

        getNextPageParam: (lastPage) => {
            const pagination = lastPage.data;

            if (
                pagination.current_page <
                pagination.last_page
            ) {
                return pagination.current_page + 1;
            }

            return undefined;
        },
    });
}
