import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, History } from "lucide-react";
import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import { DetailDialog as Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import { Failure } from "@/components/ui/Failure";
import { LoadingRows, TableSkeleton } from "@/components/ui/Skeleton";
import DivisionFilter from "@/features/shared/presentation/DivisionFilter";
import { useDebounce } from "@/features/shared/presentation/hooks/useDebounce";
import { dateLabel } from "@/features/attendance/presentation/attendance";
import { actions, type Filters } from "../data/types/correction";
import { corrections } from "../data/repositories/correction.repository";
import { useEvent, useHistory } from "./useCorrections";
import { wib } from "./times";

const field = "field min-w-0 w-full px-3 text-sm";
const pair = (a:string|null,b:string|null)=>(wib(a)||"—")+" – "+(wib(b)||"—");

function EventDetail({id,close}:{id:number;close:()=>void}) {
  const query = useEvent(id);
  const row = query.data;
  return <Modal title="Detail koreksi" description="Riwayat waktu absensi dalam WIB." icon={History} close={close}>
    {query.error ? <Failure error={query.error} retry={()=>void query.refetch()}/> :
      !row ? <LoadingRows label="Memuat riwayat…" count={4}/> :
      <div className="space-y-4 text-sm wrap-anywhere">
        <div><strong>{row.employee_name} · {dateLabel(row.attendance_date)}</strong>
          <p>{actions[row.action]} oleh {row.actor_name} ({row.actor_role === "admin" ? "Admin" : "Super Admin"})</p>
          <p className="text-muted">{row.occurred_at} WIB</p></div>
        <div className="rounded-control bg-background p-3">
          <p>Sebelum · {pair(row.before_in,row.before_out)}</p>
          <p className="font-semibold text-primary-dark">Sesudah · {pair(row.after_in,row.after_out)}</p>
        </div>
        <div><strong>Alasan</strong><p className="whitespace-pre-wrap">{row.reason || "Tidak dicantumkan"}</p></div>
        {(["in","out"] as const).map(kind=>{
          const item = row.evidence[kind];
          return item.at && <section key={kind} className="border-t border-border pt-3">
            <strong>Bukti asli check-{kind} · {wib(item.at)} WIB</strong>
            <p>{item.address || [item.latitude,item.longitude].filter(Boolean).join(", ")}</p>
            {item.has_photo && <Image alt={"Bukti check-"+kind} unoptimized width={640} height={480}
              className="mt-2 rounded-control" src={corrections.photo(id,kind)}/>}
          </section>;
        })}
      </div>}
  </Modal>;
}

export default function CorrectionHistory({personal}:{personal:boolean}) {
  const [filters,set] = useState<Filters>({page:1});
  const [id,open] = useState<number>();
  const update = (patch:Partial<Filters>)=>set(prev=>({...prev,page:1,...patch}));
  const search = useDebounce(filters.search?.trim() || "");
  const query = useHistory({...filters,search:search||undefined});
  const page = query.data;
  const {fadeUp} = usePatterns();
  return <motion.section {...fadeUp} className="panel min-w-0 overflow-hidden">
    <h2 className="px-4 pt-4 text-section font-semibold">Riwayat Koreksi</h2>
    <div className="grid gap-2 p-4 sm:grid-cols-2 xl:grid-cols-4">
      {!personal && <>
        <input type="search" aria-label="Cari karyawan" placeholder="Cari nama atau kode karyawan" className={field} onChange={e=>update({search:e.target.value})}/>
        <DivisionFilter selected={filters.division_id} update={update}/>
      </>}
      <input className={field} type="date" aria-label="Tanggal absensi" onChange={e=>update({date:e.target.value||undefined})}/>
      <select className={field} aria-label="Jenis koreksi" onChange={e=>update({action:e.target.value||undefined})}>
        <option value="">Semua jenis koreksi</option>
        {Object.entries(actions).map(([value,label])=><option key={value} value={value}>{label}</option>)}
      </select>
    </div>
    {query.error ? <Failure error={query.error} retry={()=>void query.refetch()}/> :
      !page ? <TableSkeleton columns={5} label="Memuat koreksi…"/> :
      !page.data.length ? <p className="p-6 text-center text-sm text-muted">Belum ada koreksi untuk pilihan ini.</p> : <>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-background text-xs text-muted"><tr>{["Tanggal absensi","Perubahan","Sebelum (WIB)","Sesudah (WIB)","Dicatat oleh","Aksi"].map(h=><th key={h} className="p-3">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-border">{page.data.map(row=><tr key={row.id} className="[&>td]:p-3">
            <td>{!personal && <strong className="block">{row.employee_name}</strong>}{dateLabel(row.attendance_date)}</td>
            <td>{actions[row.action]}</td><td>{pair(row.before_in,row.before_out)}</td>
            <td>{pair(row.after_in,row.after_out)}</td><td>{row.actor_name}<small className="block text-muted">{row.occurred_at} WIB</small></td>
            <td><Button variant="secondary" onClick={()=>open(row.id)}>Detail</Button></td>
          </tr>)}</tbody>
        </table></div>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border p-3 text-xs text-muted">
            <span>{page.total} catatan · Halaman {page.current_page} dari {page.last_page}</span>
            <div className="flex gap-2">{[-1,1].map(step => <Button variant="secondary" key={step} aria-label={step < 0 ? "Sebelumnya" : "Berikutnya"}
              disabled={step < 0 ? page.current_page <= 1 : page.current_page >= page.last_page}
              onClick={() => update({page:page.current_page + step})}>{step < 0 ? <ChevronLeft size={15}/> : <ChevronRight size={15}/>}</Button>)}</div>
          </footer>
      </>}
    {id && <EventDetail id={id} close={()=>open(undefined)}/>}
  </motion.section>;
}
