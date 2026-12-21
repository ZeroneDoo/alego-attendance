import { useState } from "react";
import { Ban, ChevronLeft, ChevronRight, Eye, Pencil, Plus } from "lucide-react";
import { motion } from "motion/react";
import { Button, primary } from "@/components/ui/Button";
import { Failure } from "@/components/ui/Failure";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { usePatterns } from "@/components/ui/motion";
import { Heading } from "@/features/dashboard/presentation/components/Dashboard";
import StatCard from "@/features/dashboard/presentation/components/StatCard";
import DivisionFilter from "@/features/shared/presentation/DivisionFilter";
import { dateLabel } from "@/features/attendance/presentation/attendance";
import { useDebounce } from "@/features/shared/presentation/hooks/useDebounce";
import type { Filters, Category } from "../data/types/leave";
import { LeaveDialog, type Selection } from "./LeaveDialog";
import { categories, LeaveBadge } from "./LeaveBadge";
import { type Access, useLeaves } from "./useLeaves";

const field = "field min-w-0 w-full px-3 text-sm";
const icon = "cursor-pointer rounded-control p-2 text-slate-600 hover:bg-background hover:text-primary-dark";
const types = Object.keys(categories) as Category[];

export default function LeavePage({ actor }: { actor: Access }) {
  const manage = actor.role !== "employee";
  const { fadeUp, press } = usePatterns();
  const [filters, set] = useState<Filters>({ page: 1 });
  const [dialog, open] = useState<Selection>();
  const update = (patch: Partial<Filters>) => set(prev => ({ ...prev, page: 1, ...patch }));
  const search = useDebounce(filters.search?.trim() || "");
  const query = useLeaves(actor, { ...filters, search: search || undefined });
  const page = query.data?.records;
  return <motion.div {...fadeUp} className="min-w-0 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Heading title={manage ? "Izin & Cuti" : "Riwayat Izin & Cuti"} detail={manage ? "Catatan terkonfirmasi berdasarkan hari kerja efektif." : "Lihat tanggal efektif dan status izin Anda."} />
      {manage && <motion.button {...press} className={primary} onClick={() => open({ kind:"create" })}><Plus size={16}/>Tambah izin</motion.button>}
    </div>
    {manage && <div className="grid gap-3 sm:grid-cols-3">{types.map(type => {
      const { name, icon, tone } = categories[type];
      return <StatCard compact key={type} title={name} icon={icon} tone={tone}
        value={query.data ? query.data.summary[type] ?? 0 : undefined} hint="Aktif sesuai karyawan dan tanggal"/>;
    })}</div>}
    <section className="panel min-w-0 overflow-hidden text-sm">
      <div className="grid gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3">
        {manage && <>
          <input className={field} aria-label="Cari karyawan" type="search" placeholder="Cari nama atau kode karyawan" value={filters.search ?? ""} onChange={e => update({search:e.target.value})}/>
          <DivisionFilter selected={filters.division_id} update={update}/>
        </>}
        <input className={field} aria-label="Tanggal efektif" type="date" value={filters.date ?? ""} onChange={e => update({date:e.target.value || undefined})}/>
        <select className={field} aria-label="Jenis izin" value={filters.category ?? ""} onChange={e => update({category:e.target.value || undefined})}>
          <option value="">Semua jenis</option>{types.map(t => <option value={t} key={t}>{categories[t].name}</option>)}
        </select>
        <select className={field} aria-label="Status izin" value={filters.status ?? ""} onChange={e => update({status:e.target.value || undefined})}>
          <option value="">Semua status</option><option value="active">Aktif</option><option value="cancelled">Dibatalkan</option>
        </select>
        <Button variant="secondary" onClick={() => set({ page: 1 })}>Atur ulang</Button>
      </div>
      {query.error ? <Failure error={query.error} retry={() => void query.refetch()}/> :
        !page ? <TableSkeleton columns={5} label="Memuat izin…"/> : <>
          {!page.data.length ? <p role="status" className="p-6 text-center text-muted">Tidak ada izin atau cuti sesuai filter.</p> :
          <div className="overflow-x-auto" role="region" aria-label="Tabel izin dan cuti" tabIndex={0}><table className="w-full text-left">
            <thead className="bg-background text-xs text-muted"><tr>
              {manage && <th className="p-3">Karyawan</th>}<th className="p-3">Jenis</th><th className="p-3">Periode</th>
              <th className="p-3">Status</th><th className="p-3 text-right">Aksi</th>
            </tr></thead>
            <tbody>{page.data.map(row => <tr key={row.id} className="border-t border-border">
              {manage && <td className="min-w-36 p-3 font-medium">{row.name}<span className="block text-xs text-muted">{row.division}</span></td>}
              <td className="p-3"><LeaveBadge category={row.category}/></td>
              <td className="min-w-40 p-3">{dateLabel(row.start_date)}{row.end_date !== row.start_date && " – " + dateLabel(row.end_date)}
                <span className="block text-xs text-muted">{row.duration} hari kerja</span></td>
              <td className="p-3"><span className={"badge " + (row.cancelled_at ? "bg-slate-100 text-muted" : "bg-pale-green text-primary-dark")}>{row.cancelled_at ? "Dibatalkan" : "Aktif"}</span></td>
              <td className="whitespace-nowrap p-2 text-right">
                <motion.button {...press} className={icon} aria-label={"Detail izin " + row.name} onClick={() => open({kind:"detail",row})}><Eye size={16}/></motion.button>
                {manage && !row.cancelled_at && <>
                  <motion.button {...press} className={icon} aria-label={"Ubah izin " + row.name} onClick={() => open({kind:"edit",row})}><Pencil size={16}/></motion.button>
                  <motion.button {...press} className={icon + " text-rose-700"} aria-label={"Batalkan izin " + row.name} onClick={() => open({kind:"cancel",row})}><Ban size={16}/></motion.button>
                </>}
              </td>
            </tr>)}</tbody>
          </table></div>}
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border p-3 text-xs text-muted">
            <span>{page.total} catatan · Halaman {page.current_page} dari {page.last_page}</span>
            <div className="flex gap-2">{[-1,1].map(step => <Button variant="secondary" key={step} aria-label={step < 0 ? "Sebelumnya" : "Berikutnya"}
              disabled={step < 0 ? page.current_page <= 1 : page.current_page >= page.last_page}
              onClick={() => update({page:page.current_page + step})}>{step < 0 ? <ChevronLeft size={15}/> : <ChevronRight size={15}/>}</Button>)}</div>
          </footer>
        </>}
    </section>
    {dialog && <LeaveDialog actor={actor} selection={dialog} close={() => open(undefined)}/>}
  </motion.div>;
}
