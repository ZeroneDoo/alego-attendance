"use client";

import { useEffect, useState } from "react";
import { Pause, Play, Square } from "lucide-react";

export default function TimeTracker() {
  const [seconds, setSeconds] = useState(1 * 3600 + 24 * 60 + 8); // 01:24:08
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const hh = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const mm = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-linear-to-br from-dz-forest to-dz-deep p-6 text-white shadow-lg transition duration-200 hover:-translate-y-1">
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
        viewBox="0 0 200 200"
        preserveAspectRatio="none"
      >
        <path d="M0 60 Q50 30 100 60 T200 60 V200 H0 Z" fill="#ffffff" opacity="0.07" />
        <path d="M0 90 Q50 60 100 90 T200 90 V200 H0 Z" fill="#ffffff" opacity="0.05" />
      </svg>

      <div className="relative">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold">Time Tracker</h3>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-white/80">
            <span className="h-2 w-2 rounded-full bg-white" />
            Tracking
          </span>
        </div>

        <div className="mt-10 text-center">
          <p className="font-mono text-5xl font-bold tracking-tight tabular-nums">
            {hh}:{mm}:{ss}
          </p>
          <p className="mt-2 text-xs text-white/70">Time spent on this project</p>
        </div>

        <div className="mt-10 flex items-center justify-center gap-6">
          <button
            onClick={() => setRunning((r) => !r)}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-dz-ink shadow-lg transition hover:scale-105"
            aria-label={running ? "Jeda" : "Lanjutkan"}
          >
            {running ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setSeconds(0);
            }}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500 text-white shadow-lg transition hover:scale-105"
            aria-label="Berhenti"
          >
            <Square className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}