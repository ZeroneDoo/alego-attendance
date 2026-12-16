import type { DailyMonitoringSummary, TodayAttendance } from "../../attendance/data/types/attendance.type";

export function distribution(day: DailyMonitoringSummary) {
  return [
    { label: "Sudah check-out", count: day.checked_out },
    { label: "Belum check-out", count: day.awaiting_check_out },
    { label: "Belum check-in", count: day.no_check_in },
  ];
}

export function trend(days: DailyMonitoringSummary[], today: string) {
  return days.map(day => ({
    date: day.date, count: day.date > today ? null : day.checked_in,
  }));
}

export function personalLabel(record: TodayAttendance["attendance"]) {
  if (record === null) return "Belum check-in";
  return record.status === "completed" ? "Selesai" : "Belum check-out";
}

