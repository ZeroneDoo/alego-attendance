
    import { useInfiniteQuery } from "@tanstack/react-query";

    import { divisionRepository } from "../../data/repositories/division.repository";
    import type { DivisionQueryParams } from "../../data/types/division.type";
    import { divisionKeys } from "./division.keys";

    export function useDivisions(params: DivisionQueryParams) {
        return useInfiniteQuery({
            queryKey: divisionKeys.list(params),

            initialPageParam: params.page ?? 1,

            queryFn: ({ pageParam }) =>
                divisionRepository.getAll({
                    ...params,
                    page: pageParam,
                    per_page: params.per_page ?? 10,
                }),

            getNextPageParam: (lastPage) => {
                const pagination = lastPage.data;

                if (
                    pagination.current_page <
                    pagination.last_page
                ) {
                    return pagination.current_page + 1;
                }

                return undefined;
            },
        });
    }
