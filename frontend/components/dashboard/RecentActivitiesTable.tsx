"use client";

import { recentActivities } from "@/data/mock-data";
import Avatar from "@/components/shared/Avatar";
import StatusBadge from "@/components/ui/StatusBadge";

export default function RecentActivitiesTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
            <th className="px-3 py-2.5 font-medium">Karyawan</th>
            <th className="px-3 py-2.5 font-medium">Divisi</th>
            <th className="px-3 py-2.5 font-medium">Aktivitas</th>
            <th className="px-3 py-2.5 font-medium">Target</th>
            <th className="px-3 py-2.5 font-medium">Tanggal</th>
            <th className="px-3 py-2.5 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {recentActivities.map((a) => (
            <tr
              key={a.id}
              className="border-b border-slate-50 transition-colors hover:bg-slate-50/60"
            >
              <td className="px-3 py-3">
                <div className="flex items-center gap-2.5">
                  <Avatar name={a.employee} id={a.id} size="sm" />
                  <span className="font-medium text-slate-800">{a.employee}</span>
                </div>
              </td>
              <td className="px-3 py-3 text-slate-600">{a.division}</td>
              <td className="px-3 py-3 text-slate-600">{a.activity}</td>
              <td className="px-3 py-3 text-slate-600">{a.target}</td>
              <td className="px-3 py-3 whitespace-nowrap text-slate-500">{a.date}</td>
              <td className="px-3 py-3">
                <StatusBadge status={a.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}