import { LoadingRows } from "@/components/ui/Skeleton";
import Link from "next/link";
import { useAttendanceCalendar, useMyAttendance, useTodayAttendance } from "@/features/attendance/presentation/hooks/useAttendances";
import { actionFor, clock, dateLabel, summary } from "@/features/attendance/presentation/attendance";
import { Failure, primary } from "@/features/attendance/presentation/components/AttendanceDialog";
import { personalLabel } from "../attendanceDashboard";
import { useDayChange } from "@/features/attendance/presentation/hooks/useDayChange";

const card = "min-w-0 rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5";

function Monthly({ month }: { month: string }) {
  const calendar = useAttendanceCalendar(month);
  const title = new Date(month + "-01T00:00:00+07:00").toLocaleDateString("id-ID", {
    month: "long", year: "numeric", timeZone: "Asia/Jakarta",
  });
  const totals = calendar.data && summary(calendar.data.data.attendances);
  return <section className={card}>
    <h2 className="font-semibold">{title}</h2>
    {calendar.isError ? <Failure error={calendar.error} retry={() => void calendar.refetch()}/> :
      calendar.isLoading ? <LoadingRows label="Memuat ringkasan…" count={3} /> :
      !totals ? <p role="status">Data belum tersedia.</p> :
        <dl className="mt-4 space-y-3 text-sm">
          {["Total hadir", "Selesai", "Belum check-out"].map((label, i) =>
            <div key={label} className="flex justify-between"><dt>{label}</dt><dd className="font-bold">{totals[i]}</dd></div>)}
        </dl>}
  </section>;
}

function Recent() {
  const history = useMyAttendance({ page: 1, per_page: 10 });
  const records = history.data?.data.data.slice(0, 3);
  return <section className={card}>
    <header className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-semibold">Absensi terakhir</h2>
      <Link href="/attendance" className="text-sm font-medium text-emerald-700 hover:underline">Lihat riwayat</Link>
    </header>
    {history.isError ? <Failure error={history.error} retry={() => void history.refetch()}/> :
      history.isLoading ? <LoadingRows label="Memuat riwayat…" count={3} /> :
      !records ? <p role="status">Data belum tersedia.</p> :
        !records.length ? <p className="mt-3 text-sm text-slate-500">Belum ada catatan absensi.</p> :
          <ul className="mt-3 divide-y divide-slate-100 text-sm">{records.map(record =>
            <li key={record.id} className="grid gap-1 py-3 sm:grid-cols-3">
              <span>{dateLabel(record.attendance_date)}</span>
              <span>{clock(record.check_in_at)}{record.check_out_at && " – " + clock(record.check_out_at)} WIB</span>
              <span className="font-medium sm:text-right">{personalLabel(record)}</span>
            </li>)}</ul>}
  </section>;
}

export default function AttendanceSnapshot() {
  const query = useTodayAttendance();
  const data = query.data?.data;
  useDayChange(data?.date);
  const action = actionFor(data);
  const record = data?.attendance;
  return <>
    <div className="grid gap-5 md:grid-cols-2">
      <section className={card}>
        <h2 className="font-semibold">Absensi hari ini</h2>
        {query.isError ? <Failure error={query.error} retry={() => void query.refetch()}/> :
          query.isLoading ? <LoadingRows label="Memuat absensi…" count={4} /> :
          query.isPending ? <p role="status">Data belum tersedia.</p> :
            !data?.date || (!action && record?.status !== "completed") ? <p role="alert">Data hari ini tidak tersedia.</p> : <>
              <p className="mt-1 text-sm text-[#66716b]">{dateLabel(data.date)} · {personalLabel(data.attendance)}</p>
              <dl className="my-4 flex flex-wrap gap-6 text-xs text-slate-600">
                <div><dt>Check-in (WIB)</dt><dd className="text-lg font-semibold">{clock(record?.check_in_at)}</dd></div>
                <div><dt>Check-out (WIB)</dt><dd className="text-lg font-semibold">{clock(record?.check_out_at)}</dd></div>
              </dl>
              <Link href="/attendance" className={primary}>{action === "check-in" ? "Check-in" :
                action === "check-out" ? "Check-out" : "Lihat absensi"}</Link>
            </>}
      </section>
      {query.isLoading && <div className={card}><LoadingRows label="Memuat ringkasan bulanan" count={4} /></div>}
      {data?.date && !query.isError && <Monthly month={data.date.slice(0, 7)}/>}
    </div>
    <Recent/>
  </>;
}
