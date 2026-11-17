import { targetProgress } from "@/data/mock-data";

export default function TargetProgress() {
  const { overall, completed, inProgress, pending } = targetProgress;

  const radius = 80;
  const stroke = 14;
  const circumference = Math.PI * radius; // half circle
  const completedLen = (overall / 100) * circumference;

  return (
    <div className="flex h-full flex-col rounded-2xl border border-[#e8ece9] bg-white p-5 shadow-sm">
      <h3 className="text-base font-semibold text-[#151a17]">Target Progress</h3>

      <div className="relative mt-4 flex flex-col items-center">
        <svg width="200" height="120" viewBox="0 0 200 120">
          <defs>
            <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#064b35" />
              <stop offset="55%" stopColor="#087a50" />
              <stop offset="100%" stopColor="#16885e" />
            </linearGradient>
          </defs>
          <path
            d="M 20 110 A 80 80 0 0 1 180 110"
            fill="none"
            stroke="#f0f2f0"
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          <path
            d="M 20 110 A 80 80 0 0 1 180 110"
            fill="none"
            stroke="url(#gaugeGrad)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${completedLen} ${circumference}`}
          />
        </svg>
        {/* Diubah menjadi top-12 agar posisinya pas di tengah lengkukan */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <span className="text-3xl font-bold text-[#151a17]">{overall}%</span>
          <span className="text-xs text-[#89938d]">Overall Progress</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <MiniStat label="Completed" value={completed} color="#087a50" />
        <MiniStat label="In Progress" value={inProgress} color="#16885e" />
        <MiniStat label="Pending" value={pending} color="#89938d" />
      </div>
    </div>
  );
}

function MiniStat({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-[#e8ece9] px-2 py-2.5 text-center">
      <p className="text-lg font-bold text-[#151a17]">{value}</p>
      <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#89938d]">
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
        {label}
      </p>
    </div>
  );
}
