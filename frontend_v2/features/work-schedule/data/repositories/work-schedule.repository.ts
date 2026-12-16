import { scheduleService } from "../services/work-schedule.service";
import { validateHours, type Hours, type WorkSchedule } from "../types/work-schedule.type";

function schedule(value: WorkSchedule) {
  if (!value || value.timezone !== "Asia/Jakarta" || validateHours(value)) {
    throw new Error("Respons jadwal kerja tidak valid.");
  }
  return value;
}

export const scheduleRepository = {
  get: async () => schedule((await scheduleService.get()).data),
  update: async (hours: Hours) => schedule((await scheduleService.update(hours)).data),
};
