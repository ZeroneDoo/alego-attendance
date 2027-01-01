"use client";

import { Input } from "@/components/ui/input";
import { NativeSelect as Select } from "@/components/ui/native-select";
import { useContext, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { Eye, ScrollText } from "lucide-react";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { Button } from "@/components/ui/button";
import { DetailDialog as Modal } from "@/components/ui/Modal";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { listAudit, type AuditFilters, type AuditItem } from "../data/audit";

const initial = { page: 1, search: "", date: "", module: "", action: "" };

function actionColor(event: string) {
  const action = event.split(".").at(-1);
  switch (action) {
    case "failed": case "delete": case "deleted": case "cancelled": case "revoked":
      return "bg-rose-50 text-rose-800";
    case "archive": case "archived": case "logout":
      return "bg-amber-50 text-amber-900";
    case "login": case "create": case "created": case "restore": case "restored":
      return "bg-pale-green text-primary-dark";
    default:
      return "bg-blue-50 text-blue-800";
  }
}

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

  return <div className="min-w-0 space-y-4">
    <Breadcrumb icon={ScrollText} group="Monitoring" title="Audit Trail" />
    <section className="panel min-w-0 overflow-hidden">
      <form className="grid gap-3 border-b border-border p-4 sm:grid-cols-2 xl:grid-cols-[1fr_10rem_9rem_1fr_auto_auto]"
        onSubmit={event => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          setFilters({ page: 1, search: String(form.get("search")).trim(), date: String(form.get("date")), module: String(form.get("module")), action: String(form.get("action")) });
        }}
        onReset={() => setFilters(initial)}>
        <Input name="search" className="field min-w-0 px-3" aria-label="Cari aktivitas atau pelaku" placeholder="Cari aktivitas atau pelaku" maxLength={100}/>
        <input name="date" className="field min-w-0 px-3" type="date" aria-label="Tanggal WIB"/>
        <Select className="field min-w-0 px-3" name="module" aria-label="Modul">
          <option value="">Semua modul</option>
          {(data?.modules ?? (filters.module ? [filters.module] : [])).map(name => <option key={name}>{name}</option>)}
        </Select>
        <Select className="field min-w-0 px-3" name="action" aria-label="Aksi">
          <option value="">Semua aksi</option>
          {Object.entries(data?.actions ?? (filters.action ? { [filters.action]: "Memuat aksi…" } : {}))
            .map(([code, label]) => <option key={code} value={code}>{label}</option>)}
        </Select>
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
                  <td className="px-4 py-3"><span className={"inline-block rounded-control px-2 py-1 text-xs font-medium " + actionColor(item.event)}>
                    {item.summary}
                  </span></td>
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
        {[["Waktu WIB",selected.time],["Pelaku",selected.actor],["Peran saat kejadian",selected.role?.replace("_"," ")],
          ["Hasil",selected.outcome === "success" ? "Berhasil" : selected.outcome === "failure" ? "Gagal" : null],
          ["ID permintaan",selected.request_id],["Kode event",selected.event],["ID subjek",selected.subject_id],["Ringkasan",selected.summary]].map(([label,value]) =>
          <div key={label} className="grid grid-cols-[7rem_1fr] gap-3 py-3">
            <dt className="text-muted">{label}</dt><dd className="min-w-0 break-words font-medium">{value ?? "Tidak tercatat"}</dd>
          </div>)}
        {selected.changes.map(change => <div key={change.label} className="grid grid-cols-[7rem_1fr] gap-3 py-3">
          <dt className="text-muted">{change.label}</dt>
          <dd className="min-w-0 break-words"><span className="sr-only">Sebelum </span>{change.before}
            <span aria-hidden> → </span><span className="sr-only">Sesudah </span><strong>{change.after}</strong>
          </dd>
        </div>)}
      </dl>
    </Modal>}
  </div>;
}
