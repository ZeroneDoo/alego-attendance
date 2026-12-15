
import type { CreateEmployeeRequest, Employee, EmployeeQueryParams, UpdateEmployeeRequest } from "../types/employee.type";
import { PaginatedResponse } from "@/lib/types";
import { bffRequest } from "@/lib/api/bff-client";
import type { ApiResponse } from "@/lib/types/api-response";

const PATH = '/employees'

export const employeeService = {
    getAll: (params?: EmployeeQueryParams) =>
        bffRequest<ApiResponse<PaginatedResponse<Employee>>>(
            PATH,
            {
                method: "GET",
                params,
            }
        ),

    getById: (id: string) =>
        bffRequest<ApiResponse<Employee>>(
            `${PATH}/${id}`,
            {
                method: "GET",
            }
        ),

    create: (data: CreateEmployeeRequest) =>
        bffRequest<ApiResponse<Employee>>(
            PATH,
            {
                method: "POST",
                body: JSON.stringify(data),
            }
        ),

    update: (id: string, data: UpdateEmployeeRequest) =>
        bffRequest<ApiResponse<Employee>>(
            `${PATH}/${id}`,
            {
                method: "PUT",
                body: JSON.stringify(data),
            }
        ),

    delete: (id: string) =>
        bffRequest<ApiResponse<null>>(
            `${PATH}/${id}`,
            {
                method: "DELETE",
            }
        ),
};
