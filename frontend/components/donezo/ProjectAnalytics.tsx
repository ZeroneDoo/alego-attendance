"use client";

const days = [
  { label: "S", value: 42, type: "hatched" as const },
  { label: "M", value: 58, type: "solid" as const, color: "#5dbe8f" },
  { label: "T", value: 74, type: "solid" as const, color: "#9fd9bd" },
  { label: "W", value: 92, type: "solid" as const, color: "#1f7a4d" },
  { label: "T", value: 48, type: "hatched" as const },
  { label: "F", value: 40, type: "hatched" as const },
  { label: "S", value: 36, type: "hatched" as const },
];

export default function ProjectAnalytics() {
  return (
    <div className="flex h-full flex-col rounded-3xl bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-dz-ink">Project Analytics</h3>
          <p className="mt-1 text-xs text-dz-muted">Activity in last 7 days</p>
        </div>
        <button className="rounded-full bg-dz-card px-3 py-1 text-xs font-semibold text-dz-green transition hover:bg-dz-leaf/20">
          View Report
        </button>
      </div>

      <div className="mt-8 flex flex-1 items-end justify-between gap-2 pl-4">
        {days.map((d, i) => (
          <div key={i} className="group relative flex flex-1 flex-col items-center gap-3">
            <div className="relative flex h-full w-full max-w-[30px] flex-col items-center justify-end">
              {/* Tooltip */}
              {d.type === "solid" && d.value === 74 && (
                <div className="absolute -top-2 left-1/2 z-10 -translate-x-1/2 -translate-y-full rounded-lg bg-dz-ink px-2 py-1 text-[11px] font-bold text-white opacity-0 transition group-hover:opacity-100">
                  74%
                </div>
              )}
              <div
                className="relative w-full rounded-t-full"
                style={{
                  height: `${d.value}%`,
                  minHeight: d.type === "hatched" ? 10 : undefined,
                  background:
                    d.type === "hatched"
                      ? "repeating-linear-gradient(135deg, #c9cdca 0, #c9cdca 3px, #e2e4e2 3px, #e2e4e2 6px)"
                      : d.color,
                }}
              />
            </div>
            <span className="text-xs font-semibold text-dz-muted">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}