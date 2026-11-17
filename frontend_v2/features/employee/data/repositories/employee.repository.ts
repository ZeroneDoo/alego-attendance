
import { employeeService } from "../services/employee.service";
import type { CreateEmployeeRequest, EmployeeQueryParams, UpdateEmployeeRequest } from "../types/employee.type";

export const employeeRepository = {
    getAll: (params?: EmployeeQueryParams) =>
        employeeService.getAll(params),

    getById: (id: string) =>
        employeeService.getById(id),

    create: (data: CreateEmployeeRequest) =>
        employeeService.create(data),

    update: (id: string, data: UpdateEmployeeRequest) =>
        employeeService.update(id, data),

    delete: (id: string) =>
        employeeService.delete(id),
};
