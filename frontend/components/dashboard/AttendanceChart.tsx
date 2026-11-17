"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { attendanceWeek } from "@/data/mock-data";

export default function AttendanceChart() {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={attendanceWeek} barSize={14}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef0f4" />
          <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} tick={{ fill: "#8a8f98" }} />
          <YAxis tickLine={false} axisLine={false} fontSize={12} tick={{ fill: "#8a8f98" }} width={28} />
          <Tooltip
            cursor={{ fill: "#f6f3f9" }}
            contentStyle={{
              borderRadius: 10,
              border: "1px solid #e2e8f0",
              fontSize: 12,
              boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
          <Bar dataKey="hadir" name="Present" fill="#087A50" radius={[4, 4, 0, 0]} />
          <Bar dataKey="terlambat" name="Late" fill="#63B99A" radius={[4, 4, 0, 0]} />
          <Bar dataKey="tidakHadir" name="Absent" fill="#DCEFE6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}