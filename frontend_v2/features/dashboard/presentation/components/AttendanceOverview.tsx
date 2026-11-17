import { attendanceOverview } from "@/data/mock-data";

export default function AttendanceOverview() {
  const { present, late, absent, percentage } = attendanceOverview;

  return (
    <div className="flex h-full flex-col rounded-2xl border border-[#e8ece9] bg-white p-5 shadow-sm">
      <h3 className="text-base font-semibold text-[#151a17]">Attendance Overview</h3>

      <div className="mt-4 space-y-3">
        <Row label="Present" value={present} color="#087a50" barColor="bg-[#087a50]" />
        <Row label="Late" value={late} color="#63b99a" barColor="bg-[#63b99a]" />
        <Row label="Absent" value={absent} color="#89938d" barColor="bg-[#89938d]" />
      </div>

      <div className="mt-5 flex items-center justify-between rounded-xl bg-[#f7faf8] px-4 py-3">
        <span className="text-sm font-medium text-[#66716b]">Attendance Rate</span>
        <span className="text-lg font-bold text-[#087a50]">{percentage}%</span>
      </div>

      <div className="mt-auto pt-5">
        <div className="rounded-xl bg-[#f0f8f3] p-3.5">
          <p className="text-sm font-semibold text-[#064b35]">Attendance Monitoring</p>
          <p className="mt-1 text-xs leading-relaxed text-[#66716b]">
            Check employee attendance records and identify employees who have not checked in.
          </p>
        </div>
        <button className="mt-3 w-full rounded-xl bg-[#064b35] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#043a29]">
          View Attendance
        </button>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  color,
  barColor,
}: {
  label: string;
  value: number;
  color: string;
  barColor: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className={`h-2.5 w-2.5 shrink-0 rounded-full ${barColor}`} />
      <span className="w-16 text-sm text-[#66716b]">{label}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#f0f2f0]">
        <div
          className="h-full rounded-full"
          style={{ width: `${(value / 128) * 100}%`, backgroundColor: color }}
        />
      </div>
      <span className="w-8 text-right text-sm font-semibold text-[#151a17]">{value}</span>
    </div>
  );
}