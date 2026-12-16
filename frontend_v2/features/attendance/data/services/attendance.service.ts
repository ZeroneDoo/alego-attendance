import { bffRequest } from "@/lib/api/bff-client";
import type { ApiResponse } from "@/lib/types/api-response";
import type {
  AdminAttendanceRecord, AttendanceCalendar, AttendanceMonitoring, AttendancePage,
  AttendanceParams, AttendancePhotoKind, AttendanceRecord, CheckInPayload,
  CheckOutPayload, MonitoringParams, PersonalAttendanceParams, TodayAttendance,
} from "../types/attendance.type";

const path = "attendances";
const mine = path + "/my-attendance";

function submit(kind: AttendancePhotoKind, input: CheckInPayload) {
  const body = new FormData();
  body.set("photo", input.photo, input.photo.name);
  body.set("latitude", String(input.latitude));
  body.set("longitude", String(input.longitude));
  if (input.accuracy !== undefined) body.set("accuracy", String(input.accuracy));
  return bffRequest<ApiResponse<AttendanceRecord>>(path + "/" + kind, { method: "POST", body });
}

export const attendanceService = {
  getAll: (params: AttendanceParams = {}) =>
    bffRequest<ApiResponse<AttendancePage<AdminAttendanceRecord>>>(path, { params }),
  getById: (id: number) =>
    bffRequest<ApiResponse<AdminAttendanceRecord>>(path + "/" + id),
  monitoring: (params: MonitoringParams = {}) =>
    bffRequest<ApiResponse<AttendanceMonitoring>>(path + "/monitoring", { params }),
  history: (params: PersonalAttendanceParams = {}) =>
    bffRequest<ApiResponse<AttendancePage<AttendanceRecord>>>(mine, { params }),
  personalDetail: (id: number) =>
    bffRequest<ApiResponse<AttendanceRecord>>(mine + "/" + id),
  today: () => bffRequest<ApiResponse<TodayAttendance>>(mine + "/today"),
  calendar: (month: string) =>
    bffRequest<ApiResponse<AttendanceCalendar>>(mine + "/calendar", { params: { month } }),
  checkIn: (input: CheckInPayload) => submit("check-in", input),
  checkOut: (input: CheckOutPayload) => submit("check-out", input),
  photoUrl(id: number, kind: AttendancePhotoKind) {
    if (!Number.isSafeInteger(id) || id <= 0 || (kind !== "check-in" && kind !== "check-out")) {
      throw new RangeError("Referensi foto absensi tidak valid.");
    }
    return "/api/bff/" + path + "/" + id + "/photos/" + kind;
  },
};
