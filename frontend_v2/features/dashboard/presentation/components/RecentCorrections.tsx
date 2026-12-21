import { useHistory } from "@/features/correction/presentation/useCorrections";
import { actions } from "@/features/correction/data/types/correction";
import { wib } from "@/features/correction/presentation/times";
import { dateLabel } from "@/features/attendance/presentation/attendance";
import { Panel, Preview, Result } from "./Dashboard";

export default function RecentCorrections() {
  const query = useHistory({ page: 1 });
  return <Panel title="Koreksi absensi terbaru">
    <Result query={query}>{query.data && <Preview columns={["Karyawan", "Tanggal absensi", "Perubahan", "Jam efektif (WIB)", "Dicatat oleh"]}
      empty="Belum ada koreksi absensi." rows={query.data.data.slice(0,5).map(row=>({
        id:row.id, cells:[row.employee_name,dateLabel(row.attendance_date),actions[row.action],
          wib(row.after_in)+" – "+(wib(row.after_out)||"—"),row.actor_name],
      }))}/>}</Result>
  </Panel>;
}
