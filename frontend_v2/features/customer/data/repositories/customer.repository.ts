import { customerService as api } from "../services/customer.service";
import type { Change, Filters } from "../types/customer";

export const customers = {
  list: async (filters: Filters) => (await api.list(filters)).data,
  detail: async (id: number) => (await api.detail(id)).data,
  categories: async () => (await api.categories()).data,
  change: async (input: Change) => (await api.change(input)).data,
};
