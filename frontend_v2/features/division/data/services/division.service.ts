
import { apiRequest } from "@/lib/api/http";

import type {
    ApiResponse,
    Division,
    CreateDivisionRequest,
    UpdateDivisionRequest,
    DivisionQueryParams,
} from "../types/division.type";
import { PaginatedResponse } from "@/types";

export const divisionService = {
    getAll: (params?: DivisionQueryParams) =>
        apiRequest<ApiResponse<PaginatedResponse<Division>>>(
            "/divisions",
            {
                method: "GET",
                params,
            }
        ),

    getById: (id: string) =>
        apiRequest<ApiResponse<Division>>(
            `/divisions/${id}`,
            {
                method: "GET",
            }
        ),

    create: (data: CreateDivisionRequest) =>
        apiRequest<ApiResponse<Division>>(
            "/divisions",
            {
                method: "POST",
                body: JSON.stringify(data),
            }
        ),

    update: (id: string, data: UpdateDivisionRequest) =>
        apiRequest<ApiResponse<Division>>(
            `/divisions/${id}`,
            {
                method: "PUT",
                body: JSON.stringify(data),
            }
        ),

    delete: (id: string) =>
        apiRequest<ApiResponse<null>>(
            `/divisions/${id}`,
            {
                method: "DELETE",
            }
        ),
};
