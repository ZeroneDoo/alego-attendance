import { calendarService as service } from "../services/calendar.service";
import type { HolidayChange } from "../types/calendar";

export const calendarRepository = {
  week: async () => (await service.week()).data,
  save: async (days: number[]) => (await service.save(days)).data,
  holidays: async (year: number) => (await service.holidays(year)).data,
  change: async (input: HolidayChange) => (await service.change(input)).data,
};
