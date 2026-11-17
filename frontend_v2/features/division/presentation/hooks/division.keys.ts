
import type { DivisionQueryParams } from "../../data/types/division.type";

export const divisionKeys = {
    all: ["divisions"] as const,

    lists: () => [...divisionKeys.all, "list"] as const,

    list: (params?: DivisionQueryParams) =>
        [...divisionKeys.lists(), params] as const,

    details: () => [...divisionKeys.all, "detail"] as const,

    detail: (id: string) =>
        [...divisionKeys.details(), id] as const,
};
