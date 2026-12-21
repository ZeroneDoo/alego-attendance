import { leaveService as api } from "../services/leave.service";
import type { Filters, Mutation } from "../types/leave";

export const leaves = {
  list: async (filters: Filters) => (await api.list(filters)).data,
  detail: async (id: number) => (await api.detail(id)).data,
  preview: async (start: string, end: string) => (await api.preview(start, end)).data,
  save: async (input: Mutation) => (await api.save(input)).data,
};
