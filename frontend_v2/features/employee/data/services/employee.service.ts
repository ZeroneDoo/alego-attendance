
import type { CreateEmployeeRequest, Employee, EmployeeQueryParams, UpdateEmployeeRequest } from "../types/employee.type";
import { PaginatedResponse } from "@/lib/types";
import { bffRequest } from "@/lib/api/bff-client";
import type { ApiResponse } from "@/lib/types/api-response";

const PATH = '/employees'

function profileForm(data: UpdateEmployeeRequest) {
    const form = new FormData();
    for (const [key,value] of Object.entries(data)) {
        if (data.role === "admin" && !["name", "email", "role", "is_active"].includes(key)) continue;
        if (value != null) form.append(key,value);
    }
    return form;
}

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
                body: profileForm(data),
            }
        ),

    update: (id: string, data: UpdateEmployeeRequest) =>
        bffRequest<ApiResponse<Employee>>(
            `${PATH}/${id}`,
            {
                method: "PUT",
                body: profileForm(data),
            }
        ),

    lifecycle: (id: string, restore: boolean) =>
        bffRequest<ApiResponse<Employee>>(PATH + "/" + id + (restore ? "/restore" : "/archive"), {method:"POST",body:"{}"}),
};
