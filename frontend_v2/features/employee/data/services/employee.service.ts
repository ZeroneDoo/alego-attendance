
import { apiRequest, ApiResponse } from "@/lib/api/http";
import type { CreateEmployeeRequest, Employee, EmployeeQueryParams, UpdateEmployeeRequest } from "../types/employee.type";
import { PaginatedResponse } from "@/types";

const PATH = '/employees'

export const employeeService = {
    getAll: (params?: EmployeeQueryParams) =>
        apiRequest<ApiResponse<PaginatedResponse<Employee>>>(
            PATH,
            {
                method: "GET",
                params,
            }
        ),

    getById: (id: string) =>
        apiRequest<ApiResponse<Employee>>(
            `${PATH}/${id}`,
            {
                method: "GET",
            }
        ),

    create: (data: CreateEmployeeRequest) =>
        apiRequest<ApiResponse<Employee>>(
            PATH,
            {
                method: "POST",
                body: JSON.stringify(data),
            }
        ),

    update: (id: string, data: UpdateEmployeeRequest) =>
        apiRequest<ApiResponse<Employee>>(
            `${PATH}/${id}`,
            {
                method: "PUT",
                body: JSON.stringify(data),
            }
        ),

    delete: (id: string) =>
        apiRequest<ApiResponse<null>>(
            `${PATH}/${id}`,
            {
                method: "DELETE",
            }
        ),
};
