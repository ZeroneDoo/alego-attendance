export type Hours = { start_time: string; end_time: string };
export type WorkSchedule = Hours & { id: number; timezone: "Asia/Jakarta" };

export function validateHours(hours: Hours) {
  const valid = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!valid.test(hours.start_time) || !valid.test(hours.end_time)) return "Isi kedua jam dalam format 24 jam.";
  if (hours.end_time <= hours.start_time) return "Jam selesai harus setelah jam mulai.";
}
