import { useContext, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { invalidateAttendance } from "./attendance.keys";
import { watchDayChange } from "../attendance";

export function useDayChange(serverDate?: string) {
  const userId = useContext(CurrentUser)?.id;
  const client = useQueryClient();
  useEffect(() => {
    if (!serverDate || !userId) return;
    return watchDayChange(serverDate, () => {
      void invalidateAttendance(client, userId);
      void client.invalidateQueries({ queryKey: ["leaves", userId] });
    });
  }, [serverDate, client, userId]);
}
