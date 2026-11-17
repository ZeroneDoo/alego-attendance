
import { divisionService } from "../services/division.service";

import type {
    CreateDivisionRequest,
    UpdateDivisionRequest,
    DivisionQueryParams,
} from "../types/division.type";

export const divisionRepository = {
    getAll: (params?: DivisionQueryParams) =>
        divisionService.getAll(params),

    getById: (id: string) =>
        divisionService.getById(id),

    create: (data: CreateDivisionRequest) =>
        divisionService.create(data),

    update: (id: string, data: UpdateDivisionRequest) =>
        divisionService.update(id, data),

    delete: (id: string) =>
        divisionService.delete(id),
};
