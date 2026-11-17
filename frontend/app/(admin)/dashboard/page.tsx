"use client";

import { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, ClipboardList, Target, Users } from "lucide-react";
import { formatLongDate } from "@/lib/utils";

function TodayDate() {
  const [date, setDate] = useState("");
  useEffect(() => {
    setDate(formatLongDate());
  }, []);
  if (!date) return null;
  return (
    <p className="flex items-center gap-2 text-sm font-medium text-secondary">
      <CalendarDays className="h-4 w-4" />
      {date}
    </p>
  );
}
import { summaryStats } from "@/data/mock-data";
import StatCard from "@/components/dashboard/StatCard";
import AttendanceChart from "@/components/dashboard/AttendanceChart";
import TargetProgressChart from "@/components/dashboard/TargetProgressChart";
import RecentActivitiesTable from "@/components/dashboard/RecentActivitiesTable";
import CheckInSummary from "@/components/dashboard/CheckInSummary";
import ChartCard from "@/components/ui/ChartCard";
import Card from "@/components/ui/Card";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Welcome */}
      <section className="rounded-2xl border border-slate-200/70 bg-white p-6 sm:p-7">
        <TodayDate />
        <h1 className="mt-2 text-2xl font-semibold text-slate-900 sm:text-3xl">
          Selamat Pagi, Admin! 👋
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Berikut ringkasan aktivitas dan performa karyawan perusahaan.
        </p>
      </section>

      {/* Summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Karyawan"
          value={summaryStats.totalEmployees}
          icon={Users}
          tone="primary"
          delta={4}
        />
        <StatCard
          title="Kehadiran Hari Ini"
          value={summaryStats.presentToday}
          icon={CheckCircle2}
          tone="secondary"
          delta={2}
        />
        <StatCard
          title="Target Aktif"
          value={summaryStats.activeTargets}
          icon={Target}
          tone="tertiary"
          delta={-1}
        />
        <StatCard
          title="Activity Selesai"
          value={summaryStats.completedActivities}
          icon={ClipboardList}
          tone="accent"
          delta={9}
        />
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard
          title="Grafik Kehadiran Karyawan"
          subtitle="7 hari terakhir"
        >
          <AttendanceChart />
        </ChartCard>
        <ChartCard
          title="Progress Target"
          subtitle="Perbandingan per divisi"
        >
          <TargetProgressChart />
        </ChartCard>
      </section>

      {/* Tables */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Aktivitas Terbaru
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Aktivitas terakhir yang dicatat karyawan
              </p>
            </div>
          </div>
          <RecentActivitiesTable />
        </Card>
        <Card>
          <h3 className="mb-2 text-sm font-semibold text-slate-800">
            Check-in Hari Ini
          </h3>
          <p className="mb-2 text-xs text-slate-500">
            Karyawan yang baru melakukan check-in
          </p>
          <CheckInSummary />
        </Card>
      </section>
    </div>
  );
}