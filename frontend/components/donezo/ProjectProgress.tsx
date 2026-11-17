"use client";

import { cn } from "@/lib/utils";

const HATCHED = "repeating-linear-gradient(135deg, #c9cdca 0, #c9cdca 3px, #e2e4e2 3px, #e2e4e2 6px)";

export default function ProjectProgress() {
  return (
    <div className="flex h-full flex-col rounded-3xl bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-dz-ink">Project Progress</h3>
        <button className="rounded-full bg-dz-card px-3 py-1 text-xs font-semibold text-dz-green transition hover:bg-dz-leaf/20">
          Details
        </button>
      </div>

      {/* Semi-circle gauge */}
      <div className="relative mx-auto mt-4 w-full max-w-[220px]">
        <svg viewBox="0 0 200 120" className="w-full">
          {/* Completed (dark green) */}
          <path
            d="M20 110 A80 80 0 0 1 68 51.4"
            fill="none"
            stroke="#14532d"
            strokeWidth="18"
            strokeLinecap="round"
          />
          {/* In Progress (green) */}
          <path
            d="M68 51.4 A80 80 0 0 1 132 51.4"
            fill="none"
            stroke="#1f7a4d"
            strokeWidth="18"
            strokeLinecap="round"
          />
          {/* Pending (hatched grey) */}
          <path
            d="M132 51.4 A80 80 0 0 1 180 110"
            fill="none"
            stroke="url(#hatch)"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <defs>
            <pattern id="hatch" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
              <rect width="3" height="6" fill="#1f7a4d" />
              <rect x="3" width="3" height="6" fill="#b7bbb8" />
            </pattern>
          </defs>
        </svg>

        <div className="absolute inset-x-0 bottom-1 text-center">
          <p className="text-3xl font-extrabold text-dz-ink">41%</p>
          <p className="mt-0.5 text-xs text-dz-muted">Project Ended</p>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 flex items-center justify-center gap-5">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-dz-deep" />
          <span className="text-xs font-medium text-dz-ink">Completed</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-dz-green" />
          <span className="text-xs font-medium text-dz-ink">In Progress</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full" style={{ background: HATCHED }} />
          <span className="text-xs font-medium text-dz-ink">Pending</span>
        </div>
      </div>
    </div>
  );
}