"use client";

import { useEffect, useState } from "react";
import { CalendarCheck } from "lucide-react";

export default function AttendanceSnapshot() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!now) return null;

  const time = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const date = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-[#064b35] via-[#087a50] to-[#16885e] p-5 text-white shadow-sm">
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(circle at 85% 15%, #16885e 0%, #064b35 45%, #032b20 100%)",
        }}
      />
      <div className="absolute -right-10 -top-16 h-40 w-40 rounded-full bg-white/10" />
      <div className="absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-white/5" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">Attendance Snapshot</h3>
          <CalendarCheck className="h-5 w-5 text-white/80" />
        </div>

        <div className="mt-6">
          <p className="text-4xl font-bold tabular-nums">{time}</p>
          <p className="mt-1 text-sm text-white/80">{date}</p>
        </div>

        <div className="mt-6 flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
          <span className="text-sm text-white/80">Checked in today</span>
          <span className="text-xl font-bold">96 employees</span>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-white/70">
          Real-time view of employee check-ins across all divisions.
        </p>
      </div>
    </div>
  );
}