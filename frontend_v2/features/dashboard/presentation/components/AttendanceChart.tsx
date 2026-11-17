"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { attendanceData } from "@/data/mock-data";

export default function AttendanceChart() {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={attendanceData}
          barGap={4}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <CartesianGrid vertical={false} stroke="#e8ece9" strokeDasharray="0" />
          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#89938d", fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#89938d", fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: "#f0f8f3" }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #e8ece9",
              fontSize: 13,
              boxShadow: "0 8px 24px rgba(21,26,23,0.08)",
            }}
          />
          <Bar dataKey="present" name="Present" fill="#087a50" radius={[6, 6, 0, 0]} barSize={18} />
          <Bar dataKey="late" name="Late" fill="#63b99a" radius={[6, 6, 0, 0]} barSize={18} />
          <Bar dataKey="absent" name="Absent" fill="#dcefe6" radius={[6, 6, 0, 0]} barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}