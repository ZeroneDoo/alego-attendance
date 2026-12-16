"use client";

import { reportKeys } from "@/features/daily-report/presentation/hooks/report.keys";
import { useContext } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { ApiError } from "@/lib/types/api-error";
import { attendanceRepository as repository } from "../../data/repositories/attendance.repository";
import type { AttendanceParams, MonitoringParams, PersonalAttendanceParams } from "../../data/types/attendance.type";
import { attendanceKeys as keys, invalidateAttendance } from "./attendance.keys";

function retry(failures: number, error: Error) {
  return failures < 1 && (!(error instanceof ApiError) || error.status >= 500);
}

function useAttendanceAccess() {
  const user = useContext(CurrentUser);
  return {
    userId: user?.id ?? 0,
    admin: !!user?.is_active && (user.role === "admin" || user.role === "super_admin"),
    personal: !!user?.is_active && user.role === "employee",
  };
}

export function useAttendances(params: AttendanceParams = {}) {
  const { userId, admin } = useAttendanceAccess();
  return useQuery({
    queryKey: keys.list(userId, params),
    queryFn: () => repository.getAll(params),
    enabled: admin, retry,
  });
}

export function useAttendanceMonitoring(params: MonitoringParams = {}) {
  const { userId, admin } = useAttendanceAccess();
  return useQuery({
    queryKey: keys.monitoring(userId, params),
    queryFn: () => repository.monitoring(params),
    enabled: admin, retry,
  });
}

export function useAttendanceDetail(id = 0) {
  const { userId, admin } = useAttendanceAccess();
  return useQuery({
    queryKey: keys.detail(userId, id),
    queryFn: () => repository.getById(id),
    enabled: admin && Number.isSafeInteger(id) && id > 0, retry,
  });
}

export function useMyAttendance(params: PersonalAttendanceParams = {}) {
  const { userId, personal } = useAttendanceAccess();
  return useQuery({
    queryKey: keys.history(userId, params),
    queryFn: () => repository.history(params),
    enabled: personal, retry,
  });
}

export function useMyAttendanceDetail(id = 0) {
  const { userId, personal } = useAttendanceAccess();
  return useQuery({
    queryKey: keys.personalDetail(userId, id),
    queryFn: () => repository.personalDetail(id),
    enabled: personal && Number.isSafeInteger(id) && id > 0, retry,
  });
}

export function useTodayAttendance() {
  const { userId, personal } = useAttendanceAccess();
  return useQuery({
    queryKey: keys.today(userId),
    queryFn: repository.today,
    networkMode: "always",
    enabled: personal, retry,
  });
}

export function useAttendanceCalendar(month: string) {
  const { userId, personal } = useAttendanceAccess();
  return useQuery({
    queryKey: keys.calendar(userId, month),
    queryFn: () => repository.calendar(month),
    enabled: personal && /^\d{4}-(0[1-9]|1[0-2])$/.test(month), retry,
  });
}

function useAttendanceMutation(action: typeof repository.checkIn) {
  const client = useQueryClient();
  const { userId, personal } = useAttendanceAccess();
  return useMutation({
    mutationFn: (payload: Parameters<typeof action>[0]) => {
      if (!personal) throw new ApiError("Akses ditolak.", 403);
      return action(payload);
    },
    retry: false,
    networkMode: "always",
    gcTime: 0,
    onSuccess: async () => {
      await Promise.all([invalidateAttendance(client, userId),
        client.invalidateQueries({ queryKey: reportKeys.today(userId) })]);
    },
    onError: (error) => {
      if (!(error instanceof ApiError) || ![401, 403].includes(error.status)) {
        return invalidateAttendance(client, userId);
      }
    },
  });
}

export function useCheckIn() {
  return useAttendanceMutation(repository.checkIn);
}

export function useCheckOut() {
  return useAttendanceMutation(repository.checkOut);
}
