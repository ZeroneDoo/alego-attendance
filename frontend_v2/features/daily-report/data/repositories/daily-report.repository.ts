import { reportService as api } from "../services/daily-report.service";
import type { ApiResponse } from "@/lib/types/api-response";
import type { HistoryParams, ListParams, MonitoringParams, NoteInput, Page, ReportInput } from "../types/daily-report.type";

async function data<T>(request: Promise<ApiResponse<T>>) {
  const response = await request;
  if (!response?.success || response.data === undefined) throw new Error("Respons laporan tidak tersedia.");
  return response.data;
}

export const reportRepository = {
  today: () => data(api.today()),
  history: (params: HistoryParams) => data(api.history(params)),
  detail: (id: number) => data(api.detail(id)),
  notes: (id: number, params: Page) => data(api.notes(id, params)),
  save: (input: ReportInput, id?: number) => data(id === undefined ? api.create(input) : api.update(id, input)),
  list: (params: ListParams) => data(api.list(params)),
  monitoring: (params: MonitoringParams) => data(api.monitoring(params)),
  adminDetail: (id: number) => data(api.adminDetail(id)),
  adminNotes: (id: number, params: Page) => data(api.adminNotes(id, params)),
  addNote: (id: number, input: NoteInput) => data(api.addNote(id, input)),
  editNote: (id: number, noteId: number, input: NoteInput) => data(api.editNote(id, noteId, input)),
  deleteNote: (id: number, noteId: number) => data(api.deleteNote(id, noteId)),
};
