"use client";

import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { canReadActivities, type Actor } from "@/features/activity/data/types/activity";
import { useContext, useState } from "react";
import { motion } from "motion/react";
import Link from "next/link";
import { History, Search, SlidersHorizontal, Target as Goal, LayoutGrid, List, Plus, Users, X } from "lucide-react";
import { Failure } from "@/components/ui/Failure";
import { primary, Button } from "@/components/ui/button";
import { Skeleton, TableSkeleton } from "@/components/ui/Skeleton";
import { usePatterns } from "@/components/ui/motion";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { Pagination } from "@/features/daily-report/presentation/components/ReportHistory";
import { useDebounce } from "@/features/shared/presentation/hooks/useDebounce";
import { priorities, statuses, type Choice, type Filters } from "../data/types/target";
import { TaskWorkspace } from "./TaskWorkspace";
import { useTargets } from "./hooks/useTargets";
import { Actions, CategoryBadge, TargetTable, TargetView } from "./TargetViews";
import { field, TargetDialog, Picker, type Selection } from "./TargetDialog";

type PageProps = {id?:number; category?:boolean};

export default function TargetPage(props:PageProps) {
  const user=useContext(CurrentUser);
  if (!user) return <Skeleton className="h-60 w-full"/>;
  if (!user.is_active || !user.profile_ready || user.must_change_password || !canReadActivities(user)) {
    return <p role="status">Target tidak tersedia untuk akun ini.</p>;
  }
  return <TargetContent {...props} user={user}/>;
}

function TargetContent({id,category=false,user}:PageProps & {user:Actor}) {
  const [filters,set] = useState<Filters>({page:1,archived:0});
  const search = useDebounce(filters.search?.trim());
  const api = useTargets(user,id || category ? undefined : {...filters,search},id);
  const {manage, list, detail, categories, save} = api;
  const [selection,open]=useState<Selection>();
  const [picker,pick]=useState(false);
  const [member,setMember]=useState<Choice>();
  const {fadeUp, press, collapse, stagger, item}=usePatterns();
  const [expanded,toggleFilters]=useState(false);
  const active=[filters.category_id,filters.priority,filters.status,filters.employee_id,filters.archived].filter(Boolean).length;
  const key="alego:target-view:"+user.id;
  const [asList,showList]=useState(()=>{
    try { return localStorage.getItem(key)==="list"; } catch { return false; }
  });
  const update=(patch:Partial<Filters>)=>set(prev=>({...prev,page:1,...patch}));
  const options=categories.data ?? [];
  const filtered=options.filter(c=>Boolean(c.archived_at)===Boolean(filters.archived)
    && c.name.toLowerCase().includes(search?.toLowerCase() ?? ""));
  const visible=filtered.slice((filters.page-1)*12,filters.page*12);
  const rows=list.data?.data ?? [];
  const last=category ? Math.ceil(filtered.length/12) : list.data?.last_page;
  const viewProps={manage,userId:user.role === "employee" ? user.id : undefined,open};
  const tableLoading = category || (!id && asList);
  const query=id ? detail : category ? categories : list;
  const changeMember=(choice?:Choice)=>{setMember(choice);update({employee_id:choice?.id});};
  function close(saved=false) {
    if (saved && selection?.action && filters.page>1 && (category?visible:rows).length===1) update({page:filters.page-1});
    open(undefined);
    save.reset();
  }

  return <motion.div {...fadeUp} className="min-w-0 space-y-4">
    <section className={id ? "" : "panel space-y-4 p-3 md:p-panel"}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumb icon={Goal} group={category ? "Data Master" : "CRM"}
          title={category ? "Kategori Target" : id ? detail.data?.title || "Detail Target" : "Target"}
          parent={id ? {label:"Target",href:"/crm/targets"} : undefined} />
        {!category && <Link href="/activities" className="ml-auto inline-flex items-center gap-1.5 py-2 text-sm font-medium text-primary-dark hover:underline">
          <History size={16}/>Semua Aktivitas
        </Link>}
        {!id && (manage || (!category && user.role === "employee")) && <motion.button {...press} className={primary}
          onClick={()=>open(category ? {kind:"target-categories"} : {kind:"targets"})}><Plus size={16}/>Tambah {category?"kategori":"Target"}</motion.button>}
      </header>
      {!id && <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-[1_1_16rem] max-sm:basis-full">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"/>
          <input type="search" maxLength={255} className="field w-full pl-9 pr-3" aria-label={category?"Cari kategori":"Cari Target"}
            placeholder={category?"Cari kategori":"Cari judul, kode, atau pelanggan"} value={filters.search ?? ""} onChange={e=>update({search:e.target.value})}/>
        </label>
        {category ? <select className={field+" sm:w-auto"} aria-label="Arsip" value={filters.archived} onChange={e=>update({archived:Number(e.target.value)})}>
          <option value="0">Nonarsip</option><option value="1">Diarsipkan</option>
        </select> : <>
          <Button variant="secondary" aria-expanded={expanded} aria-controls="target-filters" onClick={()=>toggleFilters(!expanded)}>
            <SlidersHorizontal size={16}/>Filter{active>0 && <span className="badge bg-pale-green text-primary-dark">{active}</span>}
          </Button>
          <div role="group" aria-label="Tampilan Target" className="ml-auto flex rounded-control border border-border bg-background p-1">
            {[false,true].map(value=><motion.button {...press} key={String(value)}
              className={"grid size-8 cursor-pointer place-items-center rounded-md "+(value===asList?"bg-card text-primary-dark shadow-sm":"text-muted hover:text-primary-dark")}
              aria-pressed={value===asList} aria-label={value?"Daftar":"Kisi"}
              onClick={()=>{
                showList(value);
                try { localStorage.setItem(key,value?"list":"grid"); } catch { /* Preferensi hanya untuk sesi ini. */ }
              }}>{value?<List size={17}/>:<LayoutGrid size={17}/>}</motion.button>)}
          </div>
        </>}
      </div>}
      {!id && !category && <div id="target-filters" hidden={!expanded}>
        {expanded && <motion.div {...collapse} className="overflow-hidden p-1">
          <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
            <label className="min-w-0 text-xs font-medium text-muted">Kategori
              <select className={field+" mt-1 text-foreground"} value={filters.category_id ?? ""} onChange={e=>update({category_id:e.target.value||undefined})}>
                <option value="">Semua kategori</option>{options.map(c=><option key={c.id} value={c.id}>{c.name}{c.archived_at && " (arsip)"}</option>)}
              </select>
            </label>
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-medium text-muted">Anggota</p>
              <div className="flex gap-2">
                <Button variant="secondary" className="min-w-0 flex-1 justify-start!" onClick={()=>pick(true)}><Users size={15}/>
                  <span className="truncate">{member?.name ?? "Semua anggota"}</span></Button>
                {member && <Button variant="secondary" aria-label="Hapus filter anggota" onClick={()=>changeMember()}><X size={15}/></Button>}
              </div>
            </div>
            {(["priority","status","archived"] as const).map(name=>{
              const choices=name==="priority"?{"":"Semua",...priorities}:name==="status"?{"":"Semua",...statuses}:{"0":"Nonarsip","1":"Diarsipkan"};
              return <fieldset key={name} className="min-w-0">
                <legend className="mb-1 text-xs font-medium text-muted">{{priority:"Prioritas",status:"Status",archived:"Arsip"}[name]}</legend>
                <div className="flex flex-wrap gap-1">{Object.entries(choices).map(([value,label])=>{
                  const selected=String(filters[name] ?? "")===value;
                  return <motion.button {...press} key={value} aria-pressed={selected}
                    className={"cursor-pointer rounded-control px-2.5 py-1.5 text-xs font-medium "+(selected?"bg-pale-green text-primary-dark":"bg-background text-muted hover:text-primary-dark")}
                    onClick={()=>update(name==="archived"?{archived:Number(value)}:{[name]:value||undefined})}>{label}</motion.button>;
                })}</div>
              </fieldset>;
            })}
            <Button className="self-end justify-self-end" variant="secondary" onClick={()=>{setMember(undefined);set({page:1,archived:0});}}>Reset filter</Button>
          </div>
        </motion.div>}
      </div>}
    </section>
    {!category && categories.error && <Failure error={categories.error} retry={()=>void categories.refetch()}/>}
    {query.error ? <Failure error={query.error} retry={()=>void query.refetch()}/> :
      query.isPending ? tableLoading ? <TableSkeleton label={category?"Kategori Target":"Target"} columns={category?3:6}/> : <Skeleton className="h-60 w-full"/> :
      id && detail.data ? <TaskWorkspace user={user} key={user.id+":"+user.role+":"+id} target={detail.data}><TargetView row={detail.data} detail {...viewProps}/></TaskWorkspace> :
      !(category ? visible : rows).length ? <p role="status" className="panel p-6 text-center text-sm text-muted">Tidak ada data yang sesuai.</p> :
      category ? <div className="panel overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="bg-background text-xs text-muted"><tr><th className="p-3">Kategori</th><th className="p-3">Warna</th>{manage && <th className="p-3">Aksi</th>}</tr></thead>
        <tbody className="divide-y divide-border">{visible.map(row=><tr key={row.id}>
          <td className="max-w-52 p-3"><CategoryBadge category={row}/></td>
          <td className="p-3">{row.color}</td>
          {manage && <td className="p-3"><Actions item={{kind:"target-categories",row}} manage open={open}/></td>}
        </tr>)}</tbody></table></div> :
      asList ? <TargetTable rows={rows} {...viewProps}/> :
      <motion.div {...stagger} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((row,index)=><motion.div className="min-w-0" key={row.id} variants={item} custom={index}>
          <TargetView row={row} {...viewProps}/>
        </motion.div>)}
      </motion.div>}
    {!id && !!last && <Pagination page={filters.page} last={last} setPage={page=>update({page})}/>}
    {picker && <Picker user={user} kind="employee" choose={changeMember} close={()=>pick(false)}/>}
    {selection && <TargetDialog selection={selection} api={api} close={close}/>}
  </motion.div>;
}
