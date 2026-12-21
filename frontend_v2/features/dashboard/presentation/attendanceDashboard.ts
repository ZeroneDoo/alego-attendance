import type { DailyMonitoringSummary, AttendanceCell } from "../../attendance/data/types/attendance.type";

export function percent(value: number | null) {
  return value == null ? "—" : value.toLocaleString("id-ID", {maximumFractionDigits:2}) + "%";
}

export function calendarLabel(working: boolean | null, holiday?: string | null) {
  return holiday ? "Hari libur · " + holiday : working == null ? "Kalender belum diketahui" : working ? "Hari kerja" : "Hari nonkerja";
}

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

export function personalLabel(record: AttendanceCell | null) {
  if (record === null) return "Belum check-in";
  return record.status === "completed" ? "Selesai" : "Belum check-out";
}
