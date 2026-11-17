import type { EmployeeQueryParams } from "../../data/types/employee.type";

export const employeeKeys = {
    all: ["employees"] as const,

    lists: () => [...employeeKeys.all, "list"] as const,

    list: (params?: EmployeeQueryParams) =>
        [...employeeKeys.lists(), params] as const,

    details: () => [...employeeKeys.all, "detail"] as const,

    detail: (id: string) =>
        [...employeeKeys.details(), id] as const,
};
