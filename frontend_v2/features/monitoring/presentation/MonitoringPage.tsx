"use client";

import { useContext, useEffect, useState } from "react";
import { Activity, ChartNoAxesCombined, Clock3, Eye, Gauge, Monitor, RefreshCw, TriangleAlert, UserCheck, Users } from "lucide-react";
import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { Grid } from "@/features/dashboard/presentation/components/Dashboard";
import StatCard from "@/features/dashboard/presentation/components/StatCard";
import type { MonitoringParams } from "../data/monitoring";
import { AlertFilters, Alerts, Card, HealthBadge, Routes, Services } from "./Panels";
import { Trend, latency, number, time } from "./Trend";
import { useMonitoring, type View } from "./useMonitoring";

const titles = {
  dashboard: ["Dashboard", "Ringkasan trafik, performa API, dan kondisi layanan."],
  traffic: ["Analitik Trafik", "Kunjungan pengguna terautentikasi dan sesi aplikasi."],
  performance: ["Performa API", "Volume permintaan dan waktu respons endpoint."],
  health: ["Kesehatan Sistem", "Status layanan berdasarkan pemeriksaan terakhir."],
  anomalies: ["Error & Anomali", "Respons bermasalah dan riwayat insiden sistem."],
};

const day = (ms: number) => new Date(ms + 7 * 3600000).toISOString().slice(0,10);
const roles: Record<string,string> = { operator:"Operator", employee:"Karyawan", admin:"Admin", super_admin:"Super Admin" };

export default function MonitoringPage({ view }: { view: View }) {
  const user = useContext(CurrentUser);
  return user?.role === "operator" ? <Workspace key={user.id} view={view} id={user.id}/> : null;
}

function Workspace({ view, id }: { view: View; id: number }) {
  const { fadeUp, press } = usePatterns();
  const [days, setDays] = useState(7);
  const [today, setToday] = useState(()=>day(Date.now()));
  const [filters, setFilters] = useState<MonitoringParams>({});
  useEffect(()=>{
    const update = ()=>setToday(day(Date.now()));
    const timer = setInterval(update,30000);
    document.addEventListener("visibilitychange",update);
    return ()=>{clearInterval(timer);document.removeEventListener("visibilitychange",update);};
  },[]);
  const from = new Date(Date.parse(today)-(days-1)*86400000).toISOString().slice(0,10);
  const q = useMonitoring(id, view, { from, to:today, interval:days===1?"hour":"day" }, filters);
  const dashboard = view === "dashboard";
  const traffic = q.traffic.data;
  const perf = q.performance.data;
  const stats = perf?.summary;
  const errors = q.errors.data;
  const visits = traffic?.summary;
  const changePage = (page:number)=>setFilters({...filters,page});
  const userCard = <StatCard title="Pengguna aktif" value={number(traffic?.active_users)} hint="5 menit terakhir" tone="emerald" icon={UserCheck} query={q.traffic}/>;
  const visitorCard = <StatCard title="Pengunjung unik" value={number(visits?.visitors)} hint="Akun berbeda" tone="blue" icon={Users} query={q.traffic}/>;
  const requestsCard = <StatCard title="Permintaan API" value={number(stats?.requests)} hint="Semua endpoint" tone="violet" icon={Activity} query={q.performance}/>;
  const errorCard = <StatCard title="Tingkat error" value={stats?.error_percent==null?"—":number(stats.error_percent)+"%"} hint="HTTP 4xx dan 5xx" tone="rose" icon={TriangleAlert} query={q.performance}/>;

  const trafficPanel = <Card title="Ikhtisar trafik" query={q.traffic} link={dashboard?"/monitoring/traffic":undefined}>
    {traffic && <>
      <div className="mb-3 flex flex-wrap gap-x-6 text-sm text-muted">
        <span><b className="text-lg text-foreground">{number(visits?.page_views)}</b> tayangan</span>
        <span><b className="text-lg text-foreground">{number(visits?.visitors)}</b> pengunjung</span>
      </div>
      <Trend kind="traffic" report={traffic}/>
    </>}
  </Card>;
  const healthPanel = <Card title="Kesehatan sistem" query={q.health} link={dashboard?"/monitoring/health":undefined}>
    {q.health.data && <Services data={q.health.data} checked={q.health.dataUpdatedAt} detail={!dashboard}/>}
  </Card>;
  const latencyPanel = <Card title="Waktu respons API" query={q.performance} link={dashboard?"/monitoring/performance":undefined}>
    {perf && <>
      <p className="mb-3 text-sm text-muted">Rata-rata <strong className="text-foreground">{latency(stats?.average_ms)}</strong> · Estimasi p95 <strong className="text-foreground">{latency(stats?.p95_ms,stats?.p95_overflow)}</strong></p>
      <Trend kind="performance" report={perf}/>
    </>}
  </Card>;
  const routesPanel = <Card title={dashboard?"Endpoint paling lambat":"Performa endpoint"} query={q.performance} link={dashboard?"/monitoring/performance":undefined}>
    {!dashboard && <select className="field mb-3 max-w-full px-3" aria-label="Urutan endpoint" value={filters.sort??"latency"}
      onChange={e=>setFilters({sort:e.target.value==="requests"?"requests":"latency",page:1})}>
      <option value="latency">Rata-rata terlama</option><option value="requests">Permintaan terbanyak</option>
    </select>}
    {perf && <Routes data={perf} page={filters.page??1} change={changePage} preview={dashboard}/>}
  </Card>;
  const alertsPanel = <Card title={dashboard?"Anomali aktif":"Riwayat anomali"} query={q.anomalies} link={dashboard?"/monitoring/anomalies":undefined}>
    {!dashboard && <AlertFilters filters={filters} change={setFilters}/>}
    {q.anomalies.data && <Alerts data={q.anomalies.data} page={filters.page??1} change={changePage} preview={dashboard}/>}
  </Card>;
  return <div className="min-w-0 space-y-4">
    <motion.header {...fadeUp} className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <div className="flex flex-wrap items-center gap-3"><h1 className="page-title">{titles[view][0]}</h1>
          {(dashboard||view==="health") && <HealthBadge data={q.health.isError?undefined:q.health.data}/>}
        </div>
        <p className="mt-1 text-sm text-muted">{titles[view][1]}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted max-sm:w-full" role="status">{q.updated?"Diperbarui "+time(q.updated):q.fetching?"Memuat…":"Belum diperbarui"}</span>
        {view!=="health" && <select aria-label="Rentang tanggal WIB" className="field px-3" value={days} onChange={event=>{
          setDays(Number(event.target.value));setFilters({...filters,page:1});
        }}>
          <option value={1}>Hari ini</option><option value={7}>7 hari terakhir</option><option value={30}>30 hari terakhir</option>
        </select>}
        <motion.button {...press} disabled={q.fetching} onClick={q.refresh} title="Segarkan data" aria-label="Segarkan data"
          className="grid size-10 cursor-pointer place-items-center rounded-control border border-border bg-white text-primary-dark hover:bg-pale-green disabled:opacity-60">
          <RefreshCw size={17} className={q.fetching?"motion-safe:animate-spin":""}/>
        </motion.button>
      </div>
    </motion.header>
    {q.stale && <p role="status" className="rounded-control bg-amber-50 p-3 text-sm text-amber-800">Sebagian data belum diperbarui. Data terakhir tetap ditampilkan.</p>}
    {dashboard && <>
      <Grid layout="metrics">{userCard}{visitorCard}{requestsCard}{errorCard}</Grid>
      <Grid layout="charts">{trafficPanel}{healthPanel}</Grid>
      <Grid layout="charts">{latencyPanel}{alertsPanel}</Grid>
      <Grid layout="charts">{routesPanel}
        <Card title="Audit terbaru" query={q.audit} link="/audit-trail">
          {q.audit.data?.items.length===0 && <p className="text-sm text-muted">Belum ada aktivitas.</p>}
          <ul className="divide-y divide-border">{q.audit.data?.items.slice(0,5).map(row=>
            <li key={row.id} className="py-2 text-label wrap-anywhere">
              <p className="font-medium">{row.summary}</p><p className="mt-1 text-xs text-muted">{row.actor??"Tidak tercatat"} · {row.time} WIB</p>
            </li>)}</ul>
        </Card>
      </Grid>
    </>}
    {view==="traffic" && <>
      <Grid layout="metrics">
        <StatCard title="Tayangan halaman" value={number(visits?.page_views)} tone="blue" icon={Eye} query={q.traffic}/>
        {visitorCard}{userCard}
        <StatCard title="Sesi valid" hint="Saat ini" value={number(traffic?.sessions)} tone="violet" icon={Monitor} query={q.traffic}/>
      </Grid>
      <Grid layout="charts">{trafficPanel}
        <Card title="Tayangan per peran" query={q.traffic}>
          {!traffic?.roles.length && <p className="text-sm text-muted">Belum ada kunjungan.</p>}
          {traffic?.roles.map(row=><div key={row.role} className="my-5 text-sm">
            <p className="mb-2 flex justify-between gap-2"><span>{roles[row.role]??row.role}</span><strong>{number(row.page_views)}</strong></p>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{width:100*row.page_views/Math.max(1,traffic.summary.page_views)+"%"}}/></div>
            <p className="mt-1 text-xs text-muted">{number(row.visitors)} pengunjung unik</p>
          </div>)}
        </Card>
      </Grid>
    </>}
    {view==="performance" && <>
      <Grid layout="metrics">{requestsCard}
        <StatCard title="Rata-rata" value={latency(stats?.average_ms)} tone="blue" icon={Clock3} query={q.performance}/>
        <StatCard title="Estimasi p95" value={latency(stats?.p95_ms,stats?.p95_overflow)} tone="violet" icon={Gauge} query={q.performance}/>
        {errorCard}
      </Grid>
      <Grid layout="pair">{latencyPanel}<Card title="Volume permintaan" query={q.performance}>{perf && <Trend kind="volume" report={perf}/>}</Card></Grid>
      <Card title="Distribusi status HTTP" query={q.performance}>
        {stats && <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          {[["2xx",stats.success],["4xx",stats.client_errors],["5xx",stats.server_errors],["Lainnya",stats.requests-stats.success-stats.client_errors-stats.server_errors]].map(([name,n])=>
            <div key={name} className="rounded-control bg-background p-3">{name}<strong className="block text-lg">{number(Number(n))}</strong></div>)}
        </div>}
      </Card>
      {routesPanel}
    </>}
    {view==="health" && healthPanel}
    {view==="anomalies" && <>
      <Grid layout="pair">
        <StatCard title="Respons HTTP 4xx" tone="amber" icon={ChartNoAxesCombined} value={number(errors?.summary.client_errors)} query={q.errors}/>
        <StatCard title="Respons HTTP 5xx" tone="rose" icon={TriangleAlert} value={number(errors?.summary.server_errors)} query={q.errors}/>
      </Grid>
      <Card title="Tren error" query={q.errors}>{errors && <Trend kind="errors" report={errors}/>}</Card>
      {alertsPanel}
    </>}
  </div>;
}
