import { bffRequest } from "@/lib/api/bff-client";
import type { ApiResponse, QueryParams } from "@/lib/types/api-response";
import type { AdminReport, DailyReport, HistoryParams, ListParams, MonitoringParams, NoteInput,
  Page, ReportInput, ReportMonitoring, ReportNote, ReportPage, TodayReport } from "../types/daily-report.type";

const admin = "daily-reports";
const mine = "my/" + admin;

function read<T>(path: string, params?: QueryParams) {
  return bffRequest<ApiResponse<T>>(path, { params, signal: AbortSignal.timeout(15000) });
}

function write<T>(path: string, method: "POST" | "PUT" | "DELETE", data?: ReportInput | NoteInput) {
  return bffRequest<ApiResponse<T>>(path, {
    method, body: JSON.stringify(data), signal: AbortSignal.timeout(15000),
  });
}

export const reportService = {
  today: () => read<TodayReport>(mine + "/today"),
  history: (params: HistoryParams) => read<ReportPage<DailyReport>>(mine, params),
  detail: (id: number) => read<DailyReport>(mine + "/" + id),
  notes: (id: number, params: Page) => read<ReportPage<ReportNote>>(mine + "/" + id + "/notes", params),
  create: (data: ReportInput) => write<DailyReport>(mine, "POST", data),
  update: (id: number, data: ReportInput) => write<DailyReport>(mine + "/" + id, "PUT", data),
  list: (params: ListParams) => read<ReportPage<AdminReport>>(admin, params),
  monitoring: (params: MonitoringParams) => read<ReportMonitoring>(admin + "/monitoring", params),
  adminDetail: (id: number) => read<AdminReport>(admin + "/" + id),
  adminNotes: (id: number, params: Page) => read<ReportPage<ReportNote>>(admin + "/" + id + "/notes", params),
  addNote: (id: number, data: NoteInput) => write<ReportNote>(admin + "/" + id + "/notes", "POST", data),
  editNote: (id: number, noteId: number, data: NoteInput) =>
    write<ReportNote>(admin + "/" + id + "/notes/" + noteId, "PUT", data),
  deleteNote: (id: number, noteId: number) => write<null>(admin + "/" + id + "/notes/" + noteId, "DELETE"),
};
