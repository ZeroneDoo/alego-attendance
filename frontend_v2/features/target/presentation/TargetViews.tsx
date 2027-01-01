import Image from "next/image";
import Link from "next/link";
import { useId, useRef } from "react";
import { motion } from "motion/react";
import { Archive, CalendarDays, Ellipsis, Pencil, RotateCcw, Target as Goal } from "lucide-react";
import { usePatterns } from "@/components/ui/motion";
import { avatarInitials, crmAvatar, rememberBrokenAvatar } from "@/features/employee/data/avatar";
import { priorities, statuses, type Target, type Category, type Member } from "../data/types/target";
import { icons, type Selection } from "./TargetDialog";

const priorityTone = {
  urgent: "bg-rose-50 text-rose-700", high: "bg-amber-50 text-amber-800",
  normal: "bg-blue-50 text-blue-700", low: "bg-slate-100 text-slate-600",
};
const date = (value:string) => new Date(value+"T00:00:00+07:00").toLocaleDateString("id-ID",
  {timeZone:"Asia/Jakarta",day:"numeric",month:"short",year:"numeric"});

export function CategoryBadge({category}:{category:Category}) {
  const Icon = icons[category.icon as keyof typeof icons] ?? Goal;
  return <span className="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-control px-2 py-1 text-xs font-medium text-slate-800"
    style={{backgroundColor:category.color+"1A"}}>
    <Icon size={15} className="shrink-0" style={{color:category.color}}/>
    <span className="truncate">{category.name}</span>
  </span>;
}

export function Actions({ item, manage, open }: {item: Selection; manage:boolean; open:(item:Selection)=>void}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const { press } = usePatterns();
  const row = item.row;
  if (!row || (row.archived_at && !manage && item.kind !== "targets")) return null;
  const label = "title" in row ? row.title : row.name;
  function select(selection:Selection) {
    menu.current?.hidePopover();
    trigger.current?.focus();
    open(selection);
  }
  return <>
    <motion.button {...press} ref={trigger} popoverTarget={id} aria-label={"Aksi "+label}
      className="relative inline-flex size-8 shrink-0 items-center justify-center rounded-control border border-border bg-card text-slate-600 hover:text-primary-dark"
      onClick={event=>{
        const rect=event.currentTarget.getBoundingClientRect();
        if(menu.current) {
          menu.current.style.top=(rect.bottom+108<window.innerHeight ? rect.bottom+4 : rect.top-104)+"px";
          menu.current.style.left=Math.max(8,Math.min(window.innerWidth-184,rect.right-176))+"px";
        }
      }}><Ellipsis size={18}/></motion.button>
    <div id={id} popover="auto" ref={menu} className="fixed inset-auto m-0 w-44 rounded-control border border-border bg-card p-1 text-sm shadow-lg">
      {!row.archived_at && <button className="flex w-full items-center gap-2 rounded-control p-2 hover:bg-background"
        onClick={()=>select(item)}><Pencil size={15}/>Edit</button>}
      <button className="flex w-full items-center gap-2 rounded-control p-2 hover:bg-background"
        onClick={()=>select({...item,action:row.archived_at?"restore":"archive"})}>
        {row.archived_at ? <><RotateCcw size={15}/>Pulihkan</> : <><Archive size={15}/>Arsipkan</>}
      </button>
    </div>
  </>;
}

export function Avatar({member}:{member:Member}) {
  const src=crmAvatar(member.avatar);
  return <span title={member.name} aria-label={member.name} role="img"
    className="relative inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-pale-green text-xs font-semibold text-primary-dark">
    {avatarInitials(member.name)}
    {src && <Image key={src} unoptimized src={src} alt="" width={32} height={32}
      className="absolute inset-0 size-full rounded-full bg-pale-green object-cover"
      onError={e=>{e.currentTarget.hidden=true; rememberBrokenAvatar(src);}}/>}
  </span>;
}

type ViewProps = {manage:boolean; userId?:number; open:(item:Selection)=>void};

function Cover({row, size}:{row:Target; size:"thumb"|"card"|"detail"}) {
  const hue=row.category?.color ?? "#059669";
  const Icon=icons[row.category?.icon as keyof typeof icons] ?? Goal;
  const frame=size==="thumb" ? "h-10 w-14 rounded-control" :
    "rounded-t-[inherit] "+(size==="detail" ? "h-40 sm:h-52" : "aspect-[3.4/1] max-h-32 w-full");
  return <div style={{backgroundColor:hue+"19"}} className={"flex shrink-0 items-center justify-center overflow-hidden "+frame}>
    {row.has_cover ? <Image unoptimized width={900} height={300} className="size-full object-cover" alt={"Sampul "+row.title}
      src={"/api/bff/targets/"+row.id+"/cover"}/> : <Icon size={size==="thumb"?18:30} style={{color:hue}} aria-hidden/>}
  </div>;
}

export function TargetProgress({row,compact=false}:{row:Target;compact?:boolean}) {
  return <div className={compact?"flex items-center gap-2":"mt-auto flex flex-wrap items-center justify-between gap-1.5"}>
    {!compact && <span>{statuses[row.status]}</span>}
    <strong className="tabular-nums">{row.progress_percent}%</strong>
    <div role="progressbar" aria-label={"Progres "+row.title} aria-valuenow={row.progress_percent}
      className={"h-1.5 overflow-hidden rounded-full bg-slate-100 "+(compact?"order-first flex-1":"w-full")}>
      <div className="h-full rounded-full bg-primary-dark" style={{width:row.progress_percent+"%"}}/>
    </div>
  </div>;
}

export function Members({members}:{members:Member[]}) {
  return members.length ? <div className="flex items-center -space-x-2.5">
    {members.slice(0,4).map(m=><Avatar key={m.id} member={m}/>)}
    {members.length>4 && <span className="rounded-full border-2 border-white bg-slate-100 px-2 py-1">+{members.length-4}</span>}
  </div> : <span className="text-muted">Belum ada anggota</span>;
}

export function Deadline({row}:{row:Target}) {
  return <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><CalendarDays size={14}/>{row.end_date ? date(row.end_date) : "Tanpa tenggat"}</span>;
}

function TargetTitle({row,detail}:{row:Target;detail?:boolean}) {
  return <div className="min-w-0">
    <h2 className={detail?"break-words text-section font-semibold":"line-clamp-2 wrap-anywhere text-sm font-semibold text-foreground"}>
      {detail ? row.title : <Link className="hover:text-primary-dark hover:underline" href={"/crm/targets/"+row.id}>{row.title}</Link>}
    </h2>
    <p className={"mt-0.5 text-muted "+(detail?"break-words text-sm":"truncate text-xs")}>{row.customer?.name ?? "Tanpa pelanggan"}</p>
  </div>;
}

export function TargetTable({rows,manage,userId,open}:ViewProps & {rows:Target[]}) {
  const {stagger,item}=usePatterns();
  return <div className="panel overflow-x-auto">
    <table className="w-full text-left text-xs max-lg:block" aria-label="Daftar Target">
      <thead className="bg-background text-muted max-lg:sr-only">
        <tr>{["Target","Status","Progres","Anggota","Tenggat","Aksi"].map(label=>
          <th key={label} scope="col" className="px-3 py-3 font-medium">{label}</th>)}</tr>
      </thead>
      <motion.tbody {...stagger} className="divide-y divide-border max-lg:block">
        {rows.map((row,index)=><motion.tr key={row.id} variants={item} custom={index}
          className="hover:bg-background max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:items-center max-lg:gap-3 max-lg:p-3 lg:[&>td]:px-3 lg:[&>td]:py-2.5">
          <td className="min-w-0 max-lg:col-span-2 max-lg:row-start-1 max-lg:pr-10 lg:w-1/3 lg:max-w-72">
            <div className="flex min-w-0 items-center gap-3">
              <Cover row={row} size="thumb"/>
              <TargetTitle row={row}/>
            </div>
          </td>
          <td><span className="badge bg-background text-slate-700">{statuses[row.status]}</span></td>
          <td className="min-w-24 lg:w-1/6"><TargetProgress row={row} compact/></td>
          <td className="max-lg:col-start-1"><Members members={row.members}/></td>
          <td className="text-muted max-lg:col-start-2"><Deadline row={row}/></td>
          <td className="max-lg:col-start-2 max-lg:row-start-1 max-lg:justify-self-end">
            {(manage || (!!userId && userId===row.created_by)) && <Actions item={{kind:"targets",row}} manage={manage} open={open}/>}
          </td>
        </motion.tr>)}
      </motion.tbody>
    </table>
  </div>;
}

export function TargetView({row, detail, manage, userId, open}:ViewProps & {row:Target;detail?:boolean}) {
  const canEdit=manage || (!!userId && userId===row.created_by);
  const members=row.members;
  return <article className={"panel flex min-w-0 flex-col "+(detail?"":"h-full motion-safe:transition-colors motion-safe:duration-200 hover:border-emerald-300")}>
    <Cover row={row} size={detail?"detail":"card"}/>
    <div className="flex min-w-0 flex-1 flex-col gap-3 p-3 text-xs sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1">
          {row.category && <CategoryBadge category={row.category}/>}
          <span className={"rounded-control px-2 py-1 text-xs font-medium "+priorityTone[row.priority]}>{priorities[row.priority]}</span>
          {row.archived_at && <span className="text-xs text-muted">Arsip</span>}
        </div>
        {canEdit && <Actions item={{kind:"targets",row}} manage={manage} open={open}/>}
      </div>
      <TargetTitle row={row} detail={detail}/>
      <TargetProgress row={row}/>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2 text-xs text-slate-600">
        {!detail && <Members members={members}/>}
        <Deadline row={row}/>
      </div>
      {detail && <>
        <section className="space-y-2 border-t border-border pt-4 text-sm">
          <h3 className="font-semibold">Ringkasan</h3>
          <p className="whitespace-pre-wrap break-words">{row.description || "Belum ada deskripsi."}</p>
          <p className="break-words text-xs text-muted">{row.code} · Mulai {date(row.start_date)} · Dibuat oleh {row.creator?.name ?? "Tidak tersedia"} · Diperbarui {new Date(row.updated_at).toLocaleString("id-ID",{timeZone:"Asia/Jakarta"})} WIB</p>
        </section>
        <section className="border-t border-border pt-4 text-sm">
          <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">Anggota Target ({members.length})</h3>
            {canEdit && !row.archived_at && <button className="font-medium text-primary-dark" onClick={()=>open({kind:"targets",row})}>Kelola anggota</button>}
          </header>
          {!members.length && <p className="text-muted">Belum ada anggota.</p>}
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{members.map(m=><li key={m.id} className="flex items-center gap-2">
            <Avatar member={m}/><span className="min-w-0 break-words">{m.name}{m.creator && " · Pembuat"}
              <small className="block text-muted">{m.division ?? "Tanpa divisi"}</small></span>
          </li>)}</ul>
        </section>
      </>}
    </div>
  </article>;
}
