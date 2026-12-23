
import type {
    Division,
    CreateDivisionRequest,
    UpdateDivisionRequest,
    DivisionQueryParams,
} from "../types/division.type";
import { PaginatedResponse } from "@/lib/types";
import { bffRequest } from "@/lib/api/bff-client";
import { ApiResponse } from "@/lib/types/api-response";

export const divisionService = {
    getAll: (params?: DivisionQueryParams) =>
        bffRequest<ApiResponse<PaginatedResponse<Division>>>(
            "/divisions",
            {
                method: "GET",
                params,
            }
        ),

    getById: (id: string) =>
        bffRequest<ApiResponse<Division>>(
            `/divisions/${id}`,
            {
                method: "GET",
            }
        ),

    create: (data: CreateDivisionRequest) =>
        bffRequest<ApiResponse<Division>>(
            "/divisions",
            {
                method: "POST",
                body: JSON.stringify(data),
            }
        ),

    update: (id: string, data: UpdateDivisionRequest) =>
        bffRequest<ApiResponse<Division>>(
            `/divisions/${id}`,
            {
                method: "PUT",
                body: JSON.stringify(data),
            }
        ),

    delete: (id: string) =>
        bffRequest<ApiResponse<null>>(
            `/divisions/${id}`,
            {
                method: "DELETE",
            }
        ),
};
