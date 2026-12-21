import type { ReportMonitoring, ReportStatus, ReportNote, TodayReport } from "../data/types/daily-report.type";

export const statuses: ReportStatus[] = ["submitted", "pending", "missed", "not_checked_in", "unknown"];
export const labels: Record<ReportStatus, [string, string]> = {
  submitted: ["Sudah dikirim", "text-emerald-800 bg-emerald-50"],
  exempt: ["Dibebaskan", "bg-violet-50 text-violet-800"],
  optional: ["Opsional", "bg-blue-50 text-blue-800"],
  pending: ["Belum dikirim", "text-amber-800 bg-amber-50"],
  missed: ["Batas terlewat", "text-rose-800 bg-rose-50"],
  not_checked_in: ["Belum check-in", "text-slate-700 bg-slate-100"],
  unknown: ["Belum diketahui", "text-indigo-800 bg-indigo-50"],
};

export function summaryStatuses(data?: ReportMonitoring): ReportStatus[] {
  if (data?.summary.exempt) return [...statuses, "exempt"];
  return data?.obligation === "optional" ? ["submitted", "optional", "not_checked_in", "unknown"] : statuses;
}

export function totals(data: ReportMonitoring) {
  return [data.employees.total, ...summaryStatuses(data).map(status => data.summary[status] ?? 0)];
}

export function ownsNote(user: { id: number; role: string; is_active: boolean } | null, note: ReportNote) {
  return !!user?.is_active && ["admin", "super_admin"].includes(user.role) && note.user_id === user.id;
}

export function validNote(text: string, original?: string) {
  return !!text.trim() && text.trim() !== original && Array.from(text).length <= 5000;
}

export function timestamp(value: string | null) {
  if (!value || !Number.isFinite(Date.parse(value))) return "Tidak tersedia";
  return new Date(value).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" }) + " WIB";
}

export function reportLink(today: TodayReport, blocked: boolean) {
  const label = "Lihat Laporan";
  if (blocked) return { label, description: "Perbarui status sebelum mengirim laporan." };
  if (today.status === "exempt") return { label, description: "Tidak wajib melapor selama izin aktif." };
  if (today.status === "not_checked_in") return { label, description: "Check-in terlebih dahulu untuk mengirim laporan." };
  if (today.status === "optional") return today.can_submit
    ? { label: "Buat Laporan", description: "Laporan hari ini opsional." }
    : { label, description: "Laporan opsional. Batas pengiriman telah berakhir." };
  if (today.status === "missed") return { label, description: "Batas pengiriman hari ini telah berakhir." };
  if (today.status === "pending" && today.can_submit) return { label: "Buat Laporan", description: "Anda sudah bisa mengirim laporan hari ini." };
  if (today.status === "submitted" && today.can_edit) return { label: "Edit Laporan", description: "Laporan masih dapat diubah sebelum batas pengiriman." };
  return { label, description: today.report ? "Laporan sudah dikirim dan hanya dapat dibaca." : "Status pengiriman belum tersedia." };
}

export function uncertainNote(status?: number) {
  return status === undefined || status >= 500 || status === 408;
}
