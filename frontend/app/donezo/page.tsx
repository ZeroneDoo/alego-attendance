"use client";

import { useState } from "react";
import Sidebar from "@/components/donezo/Sidebar";
import Topbar from "@/components/donezo/Topbar";
import StatCard from "@/components/donezo/StatCard";
import ProjectAnalytics from "@/components/donezo/ProjectAnalytics";
import Reminders from "@/components/donezo/Reminders";
import ProjectList from "@/components/donezo/ProjectList";
import TeamCollaboration from "@/components/donezo/TeamCollaboration";
import ProjectProgress from "@/components/donezo/ProjectProgress";
import TimeTracker from "@/components/donezo/TimeTracker";
import { Plus, Upload } from "lucide-react";

export default function DonezoPage() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-dz-page text-dz-ink">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-62">
        <Topbar onMenuClick={() => setMobileOpen(true)} />

        {/* Main white container */}
        <main className="mx-auto w-full max-w-375 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="rounded-4xl bg-white p-5 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.18)] sm:p-7 lg:p-9">
            {/* Header */}
            <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-dz-ink">
                  Dashboard
                </h1>
                <p className="mt-2 text-sm text-dz-muted">
                  Plan, prioritize, and accomplish your tasks with ease.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button className="inline-flex items-center gap-2 rounded-full border border-dz-green/40 px-5 py-2.5 text-sm font-semibold text-dz-green transition hover:bg-dz-green/5">
                  <Upload className="h-4 w-4" />
                  Import Data
                </button>
                <button className="inline-flex items-center gap-2 rounded-full bg-dz-green px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-dz-deep">
                  <Plus className="h-4 w-4" />
                  Add Project
                </button>
              </div>
            </header>

            {/* Stats */}
            <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                tone="dark"
                title="Total Projects"
                value="24"
                delta={6}
                note="Increased from last month"
              />
              <StatCard
                title="Ended Projects"
                value="10"
                delta={9}
                note="Increased from last month"
              />
              <StatCard
                title="Running Projects"
                value="12"
                delta={10}
                note="Increased from last month"
              />
              <StatCard
                title="Pending Project"
                value="2"
                delta={4}
                note="On Discuss"
              />
            </section>

            {/* Middle row */}
            <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
              <ProjectAnalytics />
              <Reminders />
              <ProjectList />
            </section>

            {/* Bottom row */}
            <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
              <TeamCollaboration />
              <ProjectProgress />
              <TimeTracker />
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}