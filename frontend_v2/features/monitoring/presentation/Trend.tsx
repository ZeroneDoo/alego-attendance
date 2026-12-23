import { Area, Bar, CartesianGrid, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useId } from "react";
import type { Monitoring } from "../data/monitoring";

export const number = (n?: number | null) => n == null ? "—" : n.toLocaleString("id-ID");
export const latency = (n?: number | null, overflow = false) => overflow ? ">10.000 ms" : n == null ? "—" : number(n) + " ms";
export const time = (ms: number, withDate = false) => new Date(ms).toLocaleString("id-ID", {
  timeZone: "Asia/Jakarta", timeStyle: "medium", dateStyle: withDate ? "medium" : undefined,
}) + " WIB";

const series = {
  traffic: [["page_views", "Tayangan", "#2563eb"], ["visitors", "Pengunjung unik", "#059669"]],
  performance: [["average_ms", "Rata-rata", "#7c3aed"], ["p95_ms", "Estimasi p95", "#a78bfa"]],
  errors: [["client_errors", "HTTP 4xx", "#d97706"], ["server_errors", "HTTP 5xx", "#dc2626"]],
  volume: [["requests", "Permintaan", "#2563eb"]],
} as const;

export function Trend({ kind, report }: {
  kind: keyof typeof series;
  report: Monitoring["traffic"] | Monitoring["performance"];
}) {
  const id = useId().replaceAll(":", "");
  const lines = series[kind];
  const ms = kind === "performance";
  const hourly = report.interval === "hour";
  const label = (seconds: number) => new Date(seconds * 1000).toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta", ...(hourly ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short" }),
  });
  if (!report.trend.length) return <p className="py-12 text-center text-sm text-muted">Belum ada sampel pada rentang ini.</p>;
  const start = Date.parse(report.from + "T00:00:00+07:00") / 1000;
  const step = hourly ? 3600 : 86400;
  const count = hourly ? 24 : 1 + (Date.parse(report.to) - Date.parse(report.from)) / 86400000;
  const points = new Map(report.trend.map(row => [Number(row.period), row] as const));
  const data = Array.from({length: count}, (_, i) => {
    const period = start + i * step;
    return { label: label(period), ...points.get(period) };
  });
  const overflow = report.trend.some(row => "p95_overflow" in row && row.p95_overflow);
  return <>
    <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      {lines.map(([key, name, color]) => <span key={key} className="inline-flex items-center gap-1.5">
        <span className="size-2 rounded-full" style={{background: color}}/>{name}{ms && " (ms)"}
      </span>)}
      <span className="ml-auto">{hourly ? "Jam WIB" : "Tanggal WIB"}</span>
    </div>
    <div className="h-48 min-w-0 text-xs sm:h-52">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <ComposedChart data={data} accessibilityLayer title={lines.map(l=>l[1]).join(" dan ")} margin={{left:0,right:10,top:8,bottom:0}}>
          <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 4"/>
          <XAxis dataKey="label" axisLine={false} tickLine={false} tickMargin={9} minTickGap={18} stroke="#64748b"/>
          <YAxis allowDecimals={ms} width={39} axisLine={false} tickLine={false} stroke="#64748b"
            tickFormatter={v => Number(v).toLocaleString("id-ID",{notation:"compact"})}/>
          <Tooltip cursor={{fill:"#f1f5f9"}} isAnimationActive={false} contentStyle={{borderRadius:10,borderColor:"#e2e8f0"}}
            formatter={v=>ms ? latency(Number(v)) : number(Number(v))}/>
          {lines.map(([key,name,color]) => ms ? <Area key={key} type="linear" dataKey={key} name={name}
            stroke={color} strokeWidth={2.4} fill={color} fillOpacity={0.07} dot={{ r: 2.5, fill: color }} isAnimationActive={false}/>
            : <Bar key={key} dataKey={key} name={name} fill={color} maxBarSize={26} radius={[4,4,0,0]} isAnimationActive={false}/>)}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
    {ms && overflow && <p className="text-xs text-muted">p95 di atas 10.000 ms tidak diplot.</p>}
    <table className="sr-only" id={id}><caption>Nilai grafik dalam WIB</caption>
      <thead><tr><th>Periode</th>{lines.map(([key,name])=><th key={key}>{name}</th>)}</tr></thead>
      <tbody>{report.trend.map(row=><tr key={row.period}><th>{label(row.period)}</th>
        {lines.map(([key])=><td key={key}>{ms ? latency(Reflect.get(row,key),key==="p95_ms" && Reflect.get(row,"p95_overflow")) : number(Reflect.get(row,key))}</td>)}
      </tr>)}</tbody>
    </table>
  </>;
}
