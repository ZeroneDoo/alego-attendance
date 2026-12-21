import { correctionService as api } from "../services/correction.service";
import type { Filters, Change } from "../types/correction";

export const corrections = {
  history: async (filters: Filters) => (await api.history(filters)).data,
  detail: async (id: number) => (await api.detail(id)).data,
  save: async (input: Change) => (await api.save(input)).data,
  photo: api.photo,
};
