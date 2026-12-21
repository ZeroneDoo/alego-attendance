import type { AttendanceRecord, TodayAttendance } from "../data/types/attendance.type";

export function nextMidnight(date: string) {
  return Date.parse(date + "T00:00:00+07:00") + 86_400_000;
}

export function watchDayChange(date: string, refresh: () => void) {
  const boundary = nextMidnight(date);
  if (!Number.isFinite(boundary)) return;
  let refreshed = false;
  function check() {
    if (refreshed || Date.now() < boundary) return;
    refreshed = true;
    refresh();
  }
  const timer = window.setTimeout(check, Math.max(0, boundary - Date.now() + 1000));
  window.addEventListener("pageshow", check);
  window.addEventListener("focus", check);
  document.addEventListener("visibilitychange", check);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("pageshow", check);
    window.removeEventListener("focus", check);
    document.removeEventListener("visibilitychange", check);
  };
}

export function actionFor(today?: TodayAttendance) {
  if (!today?.date || today.leave) return null;
  const record = today.attendance;
  if (record === null) return "check-in";
  if (record?.status === "checked_in" && record.check_in_at && !record.check_out_at &&
    record.attendance_date === today.date) return "check-out";
  return null;
}

export function monthGrid(month: string, offset = 0) {
  const [year, number] = month.split("-").map(Number);
  const first = new Date(Date.UTC(year, number - 1 + offset, 1));
  const key = first.toISOString().slice(0, 7);
  const start = (first.getUTCDay() + 6) % 7;
  first.setUTCMonth(first.getUTCMonth() + 1, 0);
  return { key, start, days: first.getUTCDate() };
}

export function summary(records: AttendanceRecord[]) {
  const present = records.filter(r => r.check_in_at);
  return [present.length, present.filter(r => r.status === "completed").length,
    present.filter(r => r.status === "checked_in").length];
}

export function clock(value?: string | null) {
  if (!value || !Number.isFinite(Date.parse(value))) return "—";
  return new Date(value).toLocaleTimeString("id-ID", {
    hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta",
  });
}

export function dateLabel(date: string) {
  return new Date(date + "T00:00:00+07:00").toLocaleDateString("id-ID", {
    dateStyle: "long", timeZone: "Asia/Jakarta",
  });
}

export function locationData({ latitude, longitude, accuracy }: GeolocationCoordinates) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) ||
    Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return { latitude, longitude, accuracy: Number.isFinite(accuracy) && accuracy >= 0 ? accuracy : undefined };
}

export function locationError(code: number) {
  if (code === 1) return "Izinkan akses lokasi di pengaturan browser.";
  if (code === 3) return "Pencarian lokasi melewati batas waktu.";
  return "Lokasi tidak tersedia. Pastikan GPS aktif.";
}

export function cameraError(name: string) {
  if (name === "NotAllowedError") return "Izinkan akses kamera di pengaturan browser.";
  if (name === "NotFoundError") return "Kamera tidak ditemukan.";
  return "Kamera gagal dibuka. Tutup aplikasi lain yang memakai kamera.";
}

export function stopCamera(stream?: MediaStream) {
  stream?.getTracks().forEach(track => track.stop());
}
