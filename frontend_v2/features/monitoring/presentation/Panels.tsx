import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, Clock3, Database, HardDrive, Layers, Server, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import { DetailDialog as Modal } from "@/components/ui/Modal";
import { Panel, Result, type Source } from "@/features/dashboard/presentation/components/Dashboard";
import type { Monitoring, MonitoringParams } from "../data/monitoring";
import { number, time, latency } from "./Trend";

type Health = Monitoring["health"];
type Alert = Monitoring["anomalies"]["items"][number];
const services = [
  ["laravel","Laravel API",Server], ["database","Basis data",Database], ["scheduler","Scheduler",Clock3],
  ["cache","Cache",Layers], ["private_storage","Penyimpanan privat",HardDrive],
] as const;
const status = {
  healthy: ["Sehat","bg-emerald-50 text-emerald-700"],
  unknown: ["Belum diketahui","bg-slate-100 text-slate-600"],
  unavailable: ["Tidak tersedia","bg-red-50 text-red-700"],
  degraded: ["Terganggu","bg-amber-50 text-amber-800"],
} as const;

export function HealthBadge({ data, service }: { data?: Health; service?: typeof services[number][0] }) {
  const states = services.map(([key])=>data?.[key] ?? "unknown");
  const overall = (["unavailable","degraded","unknown"] as const).find(s=>states.includes(s)) ?? "healthy";
  const [label, color] = status[service ? data?.[service] ?? "unknown" : overall];
  return <span className={"badge gap-1.5 " + color}><span className="size-1.5 rounded-full bg-current"/>{label}</span>;
}

export function Card({ title, query, link, children }: {
  title: string; query: Source; link?: string; children: ReactNode;
}) {
  return <Panel title={title}>
    {link && <Link href={link} prefetch={false} aria-label={"Lihat " + title} className="absolute right-3 top-3 rounded-control p-2 text-muted hover:bg-pale-green hover:text-primary-dark"><ArrowUpRight size={17}/></Link>}
    <Result query={query}>{children}</Result>
  </Panel>;
}

export function Services({ data, checked, detail }: { data: Health; checked: number; detail: boolean }) {
  return <div className="divide-y divide-border">
    {services.map(([key,name,Icon]) => <div key={key} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
      <span className="flex items-center gap-2.5 text-sm font-medium"><span className="rounded-control bg-background p-2 text-slate-600"><Icon size={16}/></span>{name}</span>
      {detail && <span className="text-xs text-muted">Diperiksa {time(checked,true)}</span>}
      <HealthBadge data={data} service={key}/>
    </div>)}
    <p className="pt-3 text-xs text-muted">Heartbeat scheduler terakhir · {data.heartbeat_age_seconds == null ? "Belum tercatat" : time(checked - data.heartbeat_age_seconds * 1000,true)}</p>
  </div>;
}

function Pager({ page, last, change }: { page: number; last: number; change: (n:number)=>void }) {
  const { press } = usePatterns();
  if(last <= 1 && page === 1) return null;
  return <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
    <span>Halaman {page} dari {last}</span>
    <div className="flex gap-3 font-medium text-primary-dark">
      <motion.button {...press} disabled={page<=1} className="disabled:text-muted" onClick={()=>change(page-1)}>Sebelumnya</motion.button>
      <motion.button {...press} disabled={page>=last} className="disabled:text-muted" onClick={()=>change(page+1)}>Berikutnya</motion.button>
    </div>
  </div>;
}

export function Routes({ data, preview, page, change }: {
  data: Monitoring["performance"]; preview: boolean; page: number; change: (n:number)=>void;
}) {
  return <>
    {data.items.length ? <div className="overflow-x-auto">
      <table className="w-full text-left text-label tabular-nums">
        <thead className="bg-background text-xs text-muted"><tr>
          {["Endpoint","Rata-rata","p95","Permintaan"].map(label=><th key={label} className="whitespace-nowrap px-2 py-2.5 font-medium">{label}</th>)}
        </tr></thead>
        <tbody className="divide-y divide-border">{data.items.slice(0,preview?5:20).map(row=><tr key={row.method+row.route}>
          <td className="min-w-40 max-w-80 px-2 py-3 wrap-anywhere"><span className="mr-1.5 rounded bg-blue-50 px-1.5 py-1 text-xs font-medium text-blue-700">{row.method}</span>{row.route==="unmatched"?"Rute tidak dikenal":"/"+row.route}</td>
          <td className="whitespace-nowrap px-2">{latency(row.average_ms)}</td>
          <td className="whitespace-nowrap px-2">{latency(row.p95_ms,row.p95_overflow)}</td>
          <td className="px-2">{number(row.requests)}</td>
        </tr>)}</tbody>
      </table>
    </div> : <p className="py-6 text-sm text-muted">Belum ada permintaan API.</p>}
    {!preview && <Pager page={page} last={data.last_page} change={change}/>}
  </>;
}

const categories: Record<string,string> = {
  failed_login: "Login gagal", server_error: "Error server", latency: "Latensi", volume: "Volume", heartbeat: "Heartbeat",
};

export function AlertFilters({ filters, change }: { filters: MonitoringParams; change:(f:MonitoringParams)=>void }) {
  return <div className="mb-4 grid gap-2 sm:grid-cols-3">
    {(["status","severity","category"] as const).map(key=>{
      const [label,options]: [string,Record<string,string>] = key === "status" ? ["status",{active:"Aktif",resolved:"Pulih"}] :
        key === "severity" ? ["tingkat",{critical:"Kritis",warning:"Peringatan"}] : ["kategori",categories];
      return <select key={key} className="field min-w-0 px-3" aria-label={"Filter "+label} value={filters[key]??""}
        onChange={event=>change({...filters,page:1,[key]:event.target.value||undefined})}>
        <option value="">Semua {label}</option>
        {Object.entries(options).map(([value,name])=><option key={value} value={value}>{name}</option>)}
      </select>;
    })}
  </div>;
}

export function Alerts({ data, preview, page, change }: {
  data: Monitoring["anomalies"]; preview:boolean; page:number; change:(n:number)=>void;
}) {
  const [item,setItem] = useState<Alert | null>(null);
  const level = (a:Alert)=>a.severity==="critical"?"Kritis":"Peringatan";
  return <>
    {!data.items.length && <p className="py-8 text-sm text-muted">{preview?"Tidak ada anomali aktif pada periode ini.":"Tidak ada anomali yang sesuai."}</p>}
    <div className="divide-y divide-border">{data.items.slice(0,preview?3:20).map(row=>
      <button key={row.id} className="flex w-full items-center gap-2 rounded-control py-3 text-left hover:bg-background" onClick={()=>setItem(row)}>
        <span className="min-w-0 flex-1 space-y-1">
          <span className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className={"badge "+(row.severity==="critical"?"bg-red-50 text-red-700":"bg-amber-50 text-amber-800")}>{level(row)}</span>
            {categories[row.category]} {!preview && <span className={row.resolved_at?"text-primary-dark":"text-slate-700"}>{row.resolved_at?"Pulih":"Aktif"}</span>}
          </span>
          <span className="block text-sm font-medium">{row.summary}</span>
          <span className="block text-xs text-muted">{time(row.opened_at*1000,true)} · {row.occurrences} kali</span>
        </span><ChevronRight size={16} className="text-muted"/>
      </button>)}</div>
    {!preview && <Pager page={page} last={data.last_page} change={change}/>}
    {item && <Modal icon={ShieldAlert} title="Detail anomali" description={categories[item.category]+" · "+level(item)} close={()=>setItem(null)}>
      <p className="text-sm font-medium">{item.summary}</p>
      <dl className="divide-y divide-border text-sm">
        {[["Pertama terdeteksi",time(item.opened_at*1000,true)],["Terakhir terdeteksi",time(item.last_seen*1000,true)],
          ["Jumlah kejadian",number(item.occurrences)],["Waktu pemulihan",item.resolved_at?time(item.resolved_at*1000,true):"Masih aktif"]].map(([label,value])=>
          <div key={label} className="flex flex-wrap justify-between gap-2 py-3"><dt className="text-muted">{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </Modal>}
  </>;
}
