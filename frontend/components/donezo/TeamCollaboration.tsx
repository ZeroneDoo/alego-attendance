"use client";

import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const toneMap = {
  green: "bg-dz-leaf/20 text-dz-green",
  amber: "bg-amber-100 text-amber-600",
  red: "bg-red-100 text-red-500",
} as const;

type Tone = keyof typeof toneMap;

const members: {
  name: string;
  img: number;
  task: string;
  status: string;
  tone: Tone;
}[] = [
  {
    name: "Alexandra Deff",
    img: 32,
    task: "Github Project Repository",
    status: "Completed",
    tone: "green",
  },
  {
    name: "Edwin Adenike",
    img: 43,
    task: "Integrate User Authentication System",
    status: "In Progress",
    tone: "amber",
  },
  {
    name: "Isaac Oluwatemilorun",
    img: 68,
    task: "Develop Search and Filter Functionality",
    status: "Pending",
    tone: "red",
  },
  {
    name: "David Oshodi",
    img: 57,
    task: "Responsive Layout for Homepage",
    status: "In Progress",
    tone: "amber",
  },
];

export default function TeamCollaboration() {
  return (
    <div className="flex h-full flex-col rounded-3xl bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-dz-ink">Team Collaboration</h3>
          <p className="mt-1 text-xs text-dz-muted">Working together to ship fast</p>
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-full border border-dz-green/40 px-3 py-1.5 text-xs font-semibold text-dz-green transition hover:bg-dz-green/5">
          <Plus className="h-3.5 w-3.5" />
          Add Member
        </button>
      </div>

      <ul className="mt-4 flex-1 space-y-1">
        {members.map((m) => (
          <li key={m.name} className="flex items-center gap-3 rounded-2xl px-2 py-2.5 transition hover:bg-dz-card">
            <img
              src={`https://i.pravatar.cc/100?img=${m.img}`}
              alt={m.name}
              className="h-10 w-10 shrink-0 rounded-full object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-dz-ink">{m.name}</p>
              <p className="truncate text-xs text-dz-muted">
                Working on <span className="font-semibold text-dz-ink">{m.task}</span>
              </p>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold",
                toneMap[m.tone]
              )}
            >
              {m.status}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}