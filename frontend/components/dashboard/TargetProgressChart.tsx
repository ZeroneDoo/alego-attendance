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
import { targetProgress } from "@/data/mock-data";

export default function TargetProgressChart() {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={targetProgress} layout="vertical" barSize={16}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eef0f4" />
          <XAxis type="number" tickLine={false} axisLine={false} fontSize={12} tick={{ fill: "#8a8f98" }} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="name"
            tickLine={false}
            axisLine={false}
            fontSize={12}
            tick={{ fill: "#4c5160" }}
            width={90}
          />
          <Tooltip
            cursor={{ fill: "#f6f3f9" }}
            contentStyle={{
              borderRadius: 10,
              border: "1px solid #e2e8f0",
              fontSize: 12,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
          <Bar dataKey="selesai" name="Selesai" stackId="a" fill="#659287" radius={[0, 0, 0, 0]} />
          <Bar dataKey="berjalan" name="Sedang Berjalan" stackId="a" fill="#88BDA4" radius={[0, 0, 0, 0]} />
          <Bar dataKey="belum" name="Belum Dimulai" stackId="a" fill="#B1D3B9" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}