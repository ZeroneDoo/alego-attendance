import { customers } from "@/features/customer/data/repositories/customer.repository";
import { targetService as api } from "../services/target.service";
import type { Change, Filters } from "../types/target";

export const targets = {
  list: async (filters: Filters) => (await api.list(filters)).data,
  detail: async (id: number) => (await api.detail(id)).data,
  categories: async () => (await api.categories()).data,
  change: async (input: Change) => (await api.change(input)).data,
  async choices(kind: "employee" | "customer", search: string, page: number) {
    if (kind === "customer") {
      const rows = (await customers.list({ archived: 0, page, search })).records;
      return { ...rows, data: rows.data.map(({ id, name, code }) => ({ id, name, hint: code })) };
    }
    const rows = (await api.candidates(search, page)).data;
    return { ...rows, data: rows.data.map(({ id, name, code, division }) => ({ id, name, hint: code + " · " + division })) };
  },
};
