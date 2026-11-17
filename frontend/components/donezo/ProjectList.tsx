"use client";

import { Plus, CalendarDays } from "lucide-react";

const projects = [
  { name: "Develop API Endpoints", icon: "🔗", bg: "#e8f3ee", due: "Nov 26, 2024" },
  { name: "Onboarding Flow", icon: "🚀", bg: "#eef1f6", due: "Nov 28, 2024" },
  { name: "Build Dashboard", icon: "📊", bg: "#e8f0fb", due: "Nov 30, 2024" },
  { name: "Optimize Page Load", icon: "⚡", bg: "#fbf0e6", due: "Dec 5, 2024" },
  { name: "Cross-Browser Testing", icon: "🧪", bg: "#f4eefc", due: "Dec 6, 2024" },
];

export default function ProjectList() {
  return (
    <div className="flex h-full flex-col rounded-3xl bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-dz-ink">Project</h3>
          <p className="mt-1 text-xs text-dz-muted">Your ongoing projects</p>
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-full border border-dz-green/40 px-3 py-1.5 text-xs font-semibold text-dz-green transition hover:bg-dz-green/5">
          <Plus className="h-3.5 w-3.5" />
          New
        </button>
      </div>

      <ul className="mt-5 flex-1 divide-y divide-dz-card">
        {projects.map((p) => (
          <li key={p.name} className="flex items-center gap-3 py-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base"
              style={{ backgroundColor: p.bg }}
            >
              {p.icon}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-dz-ink">{p.name}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-dz-muted">
                <CalendarDays className="h-3 w-3" />
                Due date: {p.due}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}