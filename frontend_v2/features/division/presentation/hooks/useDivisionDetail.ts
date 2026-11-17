
import { useQuery } from "@tanstack/react-query";

import { divisionRepository } from "../../data/repositories/division.repository";
import { divisionKeys } from "./division.keys";

export function useDivisionDetail(id?: string) {
    return useQuery({
        queryKey: divisionKeys.detail(id ?? ""),
        queryFn: () => divisionRepository.getById(id!),
        enabled: Boolean(id),
    });
}
