import { useEffect } from "react";
import { watchDayChange } from "@/features/attendance/presentation/attendance";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { calendarRepository as repo } from "../data/repositories/calendar.repository";

export function useWeek(user: number) {
  const cache = useQueryClient();
  const queryKey = ["work-calendar", user, "week"];
  const query = useQuery({ queryKey, queryFn: repo.week, retry: false });
  const save = useMutation({
    mutationFn: repo.save, retry: false,
    onSuccess: async week => {
      await cache.cancelQueries({ queryKey });
      cache.setQueryData(queryKey, week);
      await Promise.all(["daily-reports", "leaves"].map(module => cache.invalidateQueries({ queryKey: [module, user] })));
    },
  });
  return { query, save };
}

export function useHolidays(user: number, year: number) {
  const cache = useQueryClient();
  const key = ["work-calendar", user, "holidays"];
  const query = useQuery({ queryKey: [...key, year], queryFn: () => repo.holidays(year), retry: false });
  const today = query.data?.today;
  const { refetch } = query;
  useEffect(() => today ? watchDayChange(today, () => void refetch()) : undefined, [today, refetch]);
  const save = useMutation({
    mutationFn: repo.change, retry: false,
    onSuccess: async () => {
      await Promise.all([cache.invalidateQueries({ queryKey: key }),
        cache.invalidateQueries({ queryKey: ["attendances", user] }),
        cache.invalidateQueries({ queryKey: ["leaves", user] }),
        cache.invalidateQueries({ queryKey: ["daily-reports", user] })]);
    },
  });
  return { query, save };
}
