import { Skeleton, LoadingRegion } from "@/components/ui/Skeleton";
import Summary from "@/features/attendance/presentation/components/AttendanceSummary";
import { useAttendanceMonitoring } from "@/features/attendance/presentation/hooks/useAttendances";
import { clock } from "@/features/attendance/presentation/attendance";
import { monday } from "@/features/attendance/presentation/monitoring";
import { Failure } from "@/features/attendance/presentation/components/AttendanceDialog";
import AttendanceChart from "./AttendanceChart";
import { useDayChange } from "@/features/attendance/presentation/hooks/useDayChange";


function OverviewLoading({ loading }: { loading: boolean }) {
  if (!loading) return <p role="status">Ringkasan belum tersedia.</p>;
  return <LoadingRegion label="Memuat ringkasan mingguan…" className="grid gap-5 lg:grid-cols-2">
    <div className="grid grid-cols-2 gap-3 lg:col-span-2 lg:grid-cols-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-24 rounded-2xl"/>)}</div>
    <div className="space-y-5 rounded-2xl border border-border bg-white p-5">
      <Skeleton className="h-6 w-40" /><Skeleton className="h-5 w-3/4" /><Skeleton className="h-2" />
      {[1, 2, 3].map(i => <Skeleton key={i} className="h-4 w-1/2" />)}
    </div>
    <div className="space-y-5 rounded-2xl border border-border bg-white p-5">
      <Skeleton className="h-6 w-2/3" /><Skeleton className="h-40" />
    </div>
  </LoadingRegion>;
}

function CurrentWeek({ date }: { date: string }) {
  const week = useAttendanceMonitoring({ week_start: monday(date), per_page: 5 });
  if (week.isError) return <Failure error={week.error} retry={() => void week.refetch()}/>;
  if (week.isPending) return <OverviewLoading loading={week.isLoading} />;
  const data = week.data.data;
  const day = data.summary.find(item => item.date === data.today);
  if (!day || data.summary.length !== 7) return <p role="alert">Ringkasan minggu ini tidak tersedia.</p>;
  return <div className="space-y-4">
    <Summary day={day} title="Absensi hari ini"/>
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="mb-3 font-semibold">Waktu absensi (WIB)</h3>
        {!data.employees.data.length ? <p className="text-sm">Belum ada karyawan aktif.</p> :
          <table className="w-full table-fixed text-left text-sm">
            <thead className="bg-slate-50/70 text-xs font-medium text-slate-500"><tr>
              <th className="w-2/5 p-2">Karyawan</th><th>Masuk</th><th>Keluar</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">{data.employees.data.map(person => {
              const entry = person.attendances.find(item => item.attendance_date === day.date);
              return <tr key={person.id}>
                <td className="p-2 wrap-anywhere">{person.user.name}</td>
                <td>{clock(entry?.check_in_at)}</td><td>{clock(entry?.check_out_at)}</td>
              </tr>;
            })}</tbody>
          </table>}
      </section>
      <AttendanceChart days={data.summary} today={data.today}/>
    </div>
  </div>;
}

export default function AttendanceOverview() {
  const server = useAttendanceMonitoring({ per_page: 1 });
  useDayChange(server.data?.data.today);
  return <section className="space-y-4">
    {server.isError ? <Failure error={server.error} retry={() => void server.refetch()}/> :
      server.isPending ? <OverviewLoading loading={server.isLoading} /> :
        <CurrentWeek date={server.data.data.today}/>}
  </section>;
}
