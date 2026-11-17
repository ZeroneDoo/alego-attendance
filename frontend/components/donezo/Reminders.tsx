"use client";

import { Video } from "lucide-react";

export default function Reminders() {
  return (
    <div className="flex h-full flex-col rounded-3xl bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1">
      <h3 className="text-base font-bold text-dz-ink">Reminders</h3>
      <p className="mt-1 text-xs text-dz-muted">Don&apos;t miss anything today</p>

      <div className="mt-8 flex flex-1 flex-col rounded-2xl bg-dz-card p-5">
        <div className="flex items-center gap-2 text-dz-green">
          <span className="h-2 w-2 rounded-full bg-dz-leaf" />
          <span className="text-xs font-semibold">Meeting Today</span>
        </div>
        <h4 className="mt-3 text-xl font-extrabold leading-snug text-dz-green">
          Meeting with Arc Company
        </h4>
        <p className="mt-1 text-sm text-dz-muted">Time : 02.00 pm - 04.00 pm</p>

        <button className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-dz-green py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-dz-deep">
          <Video className="h-4 w-4" />
          Start Meeting
        </button>
      </div>
    </div>
  );
}