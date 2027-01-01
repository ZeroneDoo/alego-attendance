"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Archive, Building2, Eye, MessageCircle, Pencil, Plus, RotateCcw, UserCheck, UserMinus, Users } from "lucide-react";
import { ActivityTimeline } from "@/features/activity/presentation/ActivityTimeline";
import { motion } from "motion/react";
import { primary } from "@/components/ui/button";
import { Failure } from "@/components/ui/Failure";
import { Skeleton, TableSkeleton } from "@/components/ui/Skeleton";
import { usePatterns } from "@/components/ui/motion";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import StatCard from "@/features/dashboard/presentation/components/StatCard";
import { Pagination } from "@/features/daily-report/presentation/components/ReportHistory";
import { useDebounce } from "@/features/shared/presentation/hooks/useDebounce";
import { statuses, sources, type Customer, type Filters } from "../data/types/customer";
import { useCustomers } from "./hooks/useCustomers";
import CustomerDialog, { field, Logo, type Selection } from "./CustomerDialog";

const icon = "inline-flex size-9 shrink-0 items-center justify-center rounded-control text-slate-600 hover:bg-pale-green hover:text-primary-dark";
const tones = { prospect: "bg-amber-50 text-amber-800", active: "bg-emerald-50 text-emerald-800", inactive: "bg-slate-100 text-slate-700" };

function Status({ row }: { row: Customer }) {
  return <span className={"whitespace-nowrap rounded-full px-2 py-1 text-xs font-medium " + tones[row.status]}>
    {statuses[row.status]}{row.archived_at && " · Arsip"}
  </span>;
}

function WhatsApp({ row }: { row: Customer }) {
  return row.whatsapp && <a className="inline-flex items-center gap-1 text-primary-dark hover:underline"
    target="_blank" rel="noopener noreferrer" href={"https://wa.me/" + row.whatsapp}>
    <MessageCircle size={15}/>+{row.whatsapp}</a>;
}

function Overview({ row }: { row: Customer }) {
  const links = { instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook", website: "Situs web", maps_url: "Google Maps" } as const;
  const wib = (iso: string) => new Date(iso).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }) + " WIB";
  const info = {
    Kategori: row.category.name, Sumber: row.source, PIC: row.pic, WhatsApp: row.whatsapp && <WhatsApp row={row}/>,
    Email: row.email, Provinsi: row.province, "Kota/Kabupaten": row.city, Alamat: row.address, Catatan: row.notes,
    Pembuat: row.creator.name, Dibuat: wib(row.created_at), Diperbarui: wib(row.updated_at),
  };
  return <section className="panel space-y-5 p-panel">
    <header className="flex flex-wrap items-center gap-3 border-b border-border pb-4">
      <Logo row={row}/><div className="min-w-0 flex-1 break-words"><h2 className="text-section font-semibold">{row.name}</h2>
        <p className="text-xs text-muted">{row.code}</p></div><Status row={row}/>
    </header>
    <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
      {Object.entries(info).map(([key,value]) => <div className="min-w-0" key={key}><dt className="text-xs text-muted">{key}</dt>
        <dd className="mt-1 whitespace-pre-wrap break-words">{value || "—"}</dd></div>)}
    </dl>
    <div className="flex flex-wrap gap-4">{(Object.keys(links) as Array<keyof typeof links>).map(key => {
      const url = row[key];
      return url && /^https:\/\//i.test(url) ? <a key={key} href={url} target="_blank" rel="noopener noreferrer"
        className="text-sm font-medium text-primary-dark underline">{links[key]}</a> : null;
    })}</div>
  </section>;
}

export default function CustomerPage({ category = false, id }: { category?: boolean; id?: number }) {
  const [filters, set] = useState<Filters>({ page: 1, archived: 0 });
  const [selection, open] = useState<Selection>();
  const search = useDebounce(filters.search?.trim());
  const { user, categories, list, detail, save } = useCustomers(!id && !category ? { ...filters, search } : undefined, id);
  const { fadeUp, press } = usePatterns();
  const router = useRouter();
  const manage = user.role === "admin";
  const employee = user.role === "employee";
  const update = (patch: Partial<Filters>) => set(prev => ({ ...prev, page: 1, ...patch }));
  const records = list.data?.records;
  const summary = list.data?.summary;
  const options = categories.data ?? [];
  const filtered = options.filter(c => Boolean(c.archived_at) === Boolean(filters.archived)
    && c.name.toLowerCase().includes(search?.toLowerCase() ?? ""));
  const rows = category ? filtered.slice((filters.page-1)*10,filters.page*10) : records?.data;
  const columns = category ? ["Kategori", "Deskripsi"] : ["Pelanggan", "Kategori", "Kontak", "Status"];
  if (!category || manage) columns.push("Aksi");
  const last = category ? Math.ceil(filtered.length/10) : records?.last_page;
  const title = category ? "Kategori Pelanggan" : id ? "Detail Pelanggan" : "Pelanggan";
  const close = (saved = false) => {
    if (saved && id && selection?.action === "archive" && !manage) router.replace("/customers");
    if (saved && selection?.action && rows?.length === 1 && filters.page > 1) update({page:filters.page-1});
    open(undefined);
    save.reset();
  };

  function actions(item: Selection) {
    const row = item.row;
    if (!row) return null;
    const editable = manage || (employee && "created_by" in row && row.created_by === user.id);
    return <div className="flex items-center gap-1">
      {!id && !category && <Link className={icon} aria-label={"Detail " + row.name} href={"/customers/" + row.id}><Eye size={16}/></Link>}
      {editable && !row.archived_at && <motion.button {...press} className={icon} aria-label={"Edit " + row.name}
        onClick={() => open(item)}><Pencil size={16}/></motion.button>}
      {editable && <motion.button {...press} className={icon} aria-label={(row.archived_at ? "Pulihkan " : "Arsipkan ") + row.name}
        onClick={() => open({ ...item, action: row.archived_at ? "restore" : "archive" })}>
        {row.archived_at ? <RotateCcw size={16}/> : <Archive size={16}/>}</motion.button>}
    </div>;
  }

  return <motion.div {...fadeUp} className="min-w-0 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Breadcrumb icon={Building2} group="Data Master" title={id ? detail.data?.name || title : title}
        parent={id ? {label:"Pelanggan", href:"/customers"} : undefined} />
      {id ? detail.data && actions({kind:"customers",row:detail.data}) : (manage || (!category && employee)) &&
        <motion.button {...press} className={primary} disabled={!category && !options.some(c => !c.archived_at)}
          onClick={() => open(category ? {kind:"customer-categories"} : {kind:"customers"})}>
          <Plus size={16}/>Tambah {category ? "kategori" : "pelanggan"}</motion.button>}
    </div>
    {categories.error && <Failure error={categories.error} retry={() => void categories.refetch()}/>}
    {id ? detail.error ? <Failure error={detail.error} retry={() => void detail.refetch()}/> :
      detail.data ? <><Overview row={detail.data}/>
        <ActivityTimeline key={user.id+":"+id} context={{kind:"customer",id,archived:!!detail.data.archived_at,canRecord:detail.data.can_record_activity===true}}/>
      </> : <Skeleton className="h-64 w-full"/> :
    <>
      {!category && <>
        {categories.data && !options.some(c=>!c.archived_at) && <p className="text-sm text-amber-800">Belum ada kategori aktif. {manage ? "Tambahkan kategori terlebih dahulu." : "Hubungi Admin."}</p>}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {([["total","Total pelanggan",Building2,"blue"],["prospect","Prospek",Users,"amber"],
            ["active","Aktif",UserCheck,"emerald"],["inactive","Tidak aktif",UserMinus,"neutral"]] as const)
            .map(([key,label,Icon,tone]) => list.isPending ? <Skeleton key={key} className="h-24 w-full"/> :
              <StatCard compact key={key} title={label} value={summary && (summary[key] ?? 0)} icon={Icon} tone={tone}/>)}
        </div>
      </>}
      <section className="panel min-w-0 space-y-4 p-4 sm:p-panel">
        <div className="grid gap-3 sm:grid-cols-2 xl:flex">
          <input className={field} type="search" aria-label={"Cari " + title} placeholder={category ? "Cari kategori" : "Kode, nama, PIC, WhatsApp"}
            value={filters.search ?? ""} onChange={e => update({search:e.target.value})}/>
          {!category && <>
            <select aria-label="Kategori" className={field} onChange={e=>update({category_id:e.target.value || undefined})}>
              <option value="">Semua kategori</option>{options.map(c=><option key={c.id} value={c.id}>{c.name}{c.archived_at && " (arsip)"}</option>)}
            </select>
            <select aria-label="Status" className={field} onChange={e=>update({status:e.target.value || undefined})}>
              <option value="">Semua status</option>{Object.entries(statuses).map(([k,v])=><option key={k} value={k}>{v}</option>)}
            </select>
            <select aria-label="Sumber" className={field} onChange={e=>update({source:e.target.value || undefined})}>
              <option value="">Semua sumber</option>{sources.map(s=><option key={s}>{s}</option>)}
            </select>
          </>}
          {!employee && <select aria-label="Arsip" className={field} onChange={e=>update({archived:Number(e.target.value)})}>
            <option value="0">Nonarsip</option><option value="1">Diarsipkan</option>
          </select>}
        </div>
        {!category && list.error && <Failure error={list.error} retry={()=>void list.refetch()}/>}
        {(category ? categories : list).isPending ? <TableSkeleton label={title} columns={columns.length}/> :
          rows?.length ? <div className="overflow-x-auto" role="region" aria-label={title} tabIndex={0}>
            <table className="w-full text-left text-sm">
              <thead className="bg-background text-xs text-muted"><tr>{columns.map(c=><th key={c} className="px-3 py-2 font-medium">{c}</th>)}</tr></thead>
              <tbody className="divide-y divide-border">{rows.map(row => <tr key={row.id}>
                {"code" in row ? <>
                  <td className="p-3"><Link className="flex items-center gap-3" href={"/customers/"+row.id}><Logo row={row}/>
                    <span className="font-medium">{row.name}<small className="block text-muted">{row.code}</small></span></Link></td>
                  <td className="p-3">{row.category.name}</td>
                  <td className="p-3">{row.pic ?? "—"}<div><WhatsApp row={row}/></div></td>
                  <td className="p-3"><Status row={row}/></td>
                  <td className="p-3">{actions({kind:"customers",row})}</td>
                </> : <>
                  <td className="p-3 font-medium">{row.name}</td><td className="max-w-md break-words p-3">{row.description || "—"}</td>
                  {manage && <td className="p-3">{actions({kind:"customer-categories",row})}</td>}
                </>}
              </tr>)}</tbody>
            </table>
          </div> : !(category ? categories : list).error && <p className="p-6 text-center text-sm text-muted">Tidak ada data yang sesuai.</p>}
        {!!last && <Pagination page={filters.page} last={last} setPage={page=>update({page})}/>}
      </section>
    </>}
    {selection && <CustomerDialog selection={selection} categories={options} save={save} close={close}/>}
  </motion.div>;
}
