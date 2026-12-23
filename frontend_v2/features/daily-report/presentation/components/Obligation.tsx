import type { TodayReport } from "../../data/types/daily-report.type";

const labels = { required:"Wajib", optional:"Opsional", exempt:"Dibebaskan", legacy:"Belum diketahui", not_checked_in:"Menunggu check-in" };

export default function Obligation({ value }: {value: TodayReport["obligation"]}) {
  return <span className="block text-xs text-muted">Kewajiban · {labels[value]}</span>;
}
