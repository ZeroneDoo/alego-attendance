"use client";

import { useContext, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Eye, ScrollText } from "lucide-react";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { listAudit, type AuditFilters, type AuditItem } from "../data/audit";

const initial = { page: 1, search: "", date: "", module: "" };

export default function AuditTrail() {
  const user = useContext(CurrentUser);
  const [filters, setFilters] = useState<AuditFilters>(initial);
  const [selected, setSelected] = useState<AuditItem | null>(null);
  const { data, isPending, isError, refetch, isFetching } = useQuery({
    queryKey: ["audit-trail", user?.id, filters],
    queryFn: ({ signal }) => listAudit(filters, signal),
    enabled: user?.role === "operator",
    retry: false,
  });

  return <div className="min-w-0 space-y-5">
    <header>
      <h1 className="page-title">Audit Trail</h1>
      <p className="mt-1 text-sm text-muted">Riwayat aktivitas aplikasi dalam waktu Indonesia Barat.</p>
    </header>
    <section className="panel min-w-0 overflow-hidden">
      <form className="grid gap-3 border-b border-border p-4 sm:grid-cols-2 xl:grid-cols-[1fr_11rem_12rem_auto_auto]"
        onSubmit={event => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          setFilters({ page: 1, search: String(form.get("search")).trim(), date: String(form.get("date")), module: String(form.get("module")) });
        }}
        onReset={() => setFilters(initial)}>
        <input name="search" className="field min-w-0 px-3" aria-label="Cari aktivitas atau pelaku" placeholder="Cari aktivitas atau pelaku" maxLength={100}/>
        <input name="date" className="field min-w-0 px-3" type="date" aria-label="Tanggal WIB"/>
        <select className="field min-w-0 px-3" name="module" aria-label="Modul">
          <option value="">Semua modul</option>
          {(data?.modules ?? (filters.module ? [filters.module] : [])).map(name => <option key={name}>{name}</option>)}
        </select>
        <Button type="submit">Terapkan</Button>
        <Button type="reset" variant="secondary">Reset</Button>
      </form>
      {isError && <div role="alert" className="flex flex-wrap items-center justify-center gap-3 p-5 text-sm">
        Aktivitas gagal dimuat. <Button variant="secondary" disabled={isFetching} onClick={() => refetch()}>Coba lagi</Button>
      </div>}
      {isPending && <TableSkeleton label="Memuat aktivitas" columns={5}/>}
      {data && <>
        {data.items.length === 0 ? <p className="p-8 text-center text-sm text-muted">Tidak ada aktivitas yang sesuai.</p> :
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-background text-xs text-muted">
                <tr>{["Waktu WIB", "Pelaku", "Modul", "Aktivitas", "Detail"].map(title => <th className="px-4 py-3 font-medium" key={title}>{title}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.items.map(item => <tr key={item.id}>
                  <td className="px-4 py-3 tabular-nums">{item.time}</td>
                  <td className="max-w-56 break-words px-4 py-3 font-medium">{item.actor ?? "Tidak tercatat"}
                    <div className="text-xs font-normal capitalize text-muted">{item.role?.replace("_"," ")}</div>
                  </td>
                  <td className="px-4 py-3">{item.module}</td>
                  <td className="px-4 py-3">{item.summary}<div className="text-xs text-muted">{item.event}</div></td>
                  <td className="px-4 py-3"><button className="rounded-control p-2 text-primary-dark hover:bg-pale-green"
                    aria-label={"Detail " + item.summary} onClick={() => setSelected(item)}><Eye size={17}/></button></td>
                </tr>)}
              </tbody>
            </table>
          </div>}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4 text-xs text-muted">
          <span>{data.total} aktivitas · Halaman {filters.page} dari {data.last_page}</span>
          <div className="flex gap-2">
            <Button variant="secondary" disabled={filters.page <= 1} onClick={() => setFilters({...filters,page:filters.page-1})}>Sebelumnya</Button>
            <Button variant="secondary" disabled={filters.page >= data.last_page} onClick={() => setFilters({...filters,page:filters.page+1})}>Berikutnya</Button>
          </div>
        </footer>
      </>}
    </section>
    {selected && <Modal title="Detail aktivitas" description={selected.module} icon={ScrollText} close={() => setSelected(null)}>
      <dl className="divide-y divide-border text-sm">
        {[["Waktu WIB",selected.time],["Pelaku",selected.actor],["Peran saat ini",selected.role?.replace("_"," ")],["Jenis aktivitas",selected.event],["Ringkasan",selected.summary]].map(([label,value]) =>
          <div key={label} className="grid grid-cols-[7rem_1fr] gap-3 py-3">
            <dt className="text-muted">{label}</dt><dd className="min-w-0 break-words font-medium">{value ?? "Tidak tercatat"}</dd>
          </div>)}
      </dl>
    </Modal>}
  </div>;
}
