"use client";

import {useContext,useState} from "react";
import {motion} from "motion/react";
import {AtSign,History,SlidersHorizontal,CalendarClock,CheckSquare,Ellipsis,MapPin,MessageCircle,NotebookPen,Pencil,Phone,Plus,Trash2,Users} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Skeleton} from "@/components/ui/Skeleton";
import {usePatterns} from "@/components/ui/motion";
import {CurrentUser} from "@/features/auth/presentation/hooks/useMe";
import {Pagination} from "@/features/daily-report/presentation/components/ReportHistory";
import {Avatar} from "@/features/target/presentation/TargetViews";
import {field} from "@/features/target/presentation/TargetDialog";
import {canReadActivities,type Actor,followUps,grouped,mayEdit,types,writable,type Context,type Filters,type Activity} from "../data/types/activity";
import {useActivities} from "./hooks/useActivities";
import {ActivityForm} from "./ActivityForm";
import {Attachments} from "./Attachments";

const icons={phone:Phone,whatsapp:MessageCircle,email:AtSign,meeting:Users,visit:MapPin,follow_up:CalendarClock,
  task_work:CheckSquare,note:NotebookPen,other:Ellipsis};
const dayLabel=(day:string)=>new Date(day+"T00:00:00+07:00").toLocaleDateString("id-ID",
  {timeZone:"Asia/Jakarta",weekday:"long",day:"numeric",month:"short",year:"numeric"});

export type Selection={action:"create"|"edit"|"delete";row?:Activity;revision?:number};

export function ActivityTimeline({context}:{context:Context}){
  const user=useContext(CurrentUser);
  if (!canReadActivities(user)) return <p role="status">Aktivitas belum tersedia untuk akun ini.</p>;
  return <Timeline user={user} context={context}/>;
}

function ActivityTime({row}:{row:Activity}){
  const [now]=useState(()=>Date.now());
  if(!row.activity_time) return null;
  const iso=row.activity_date+"T"+row.activity_time+"+07:00";
  const seconds=(Date.parse(iso)-now)/1000;
  const [unit,size]=Math.abs(seconds)<60?["second",1] as const:Math.abs(seconds)<3600?["minute",60] as const:
    Math.abs(seconds)<86400?["hour",3600] as const:["day",86400] as const;
  const exact=dayLabel(row.activity_date)+" · "+row.activity_time+" WIB";
  return <time dateTime={iso} title={exact} aria-label={exact}>{new Intl.RelativeTimeFormat("id-ID",{numeric:"auto"}).format(Math.trunc(seconds/size),unit)}</time>;
}

function Timeline({user,context}:{user:Actor;context:Context}){
  const [filters,set]=useState<Filters>({page:1});
  const [selection,open]=useState<Selection>();
  const {list,save}=useActivities(user,context,filters);
  const {item,stagger,press}=usePatterns();
  const data=list.data;
  const drawer=context.kind==="target"&&!!context.task;
  const [composer,reset]=useState(0);
  const allowed=writable(context) && (user.role==="admin" || (user.role==="employee" &&
    (context.kind!=="customer" || context.canRecord)));
  const revision=context.kind==="target"?context.target.revision:undefined;
  return <section className={drawer?"flex min-w-0 flex-col gap-3 text-sm lg:h-full":"min-w-0 space-y-3 rounded-control border border-border bg-card p-3 text-sm sm:p-4"}>
    <div className={drawer?"min-h-0 flex-1 space-y-3 lg:overflow-y-auto lg:overscroll-contain lg:pr-1":"space-y-3"}>
    <header className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 text-section font-semibold">{drawer?<><History size={16}/>Aktivitas</>:"Riwayat aktivitas"}</h2>
      {allowed && !drawer && <motion.div {...press}><Button onClick={()=>open({action:"create",revision})}><Plus size={16}/>Catat aktivitas</Button></motion.div>}
    </header>
    <details className="text-xs">
      <summary className="inline-flex cursor-pointer items-center gap-1 font-medium text-primary-dark"><SlidersHorizontal size={14}/>Filter aktivitas</summary>
      <form className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2" onReset={()=>set({page:1})} onSubmit={e=>{
        e.preventDefault();
        const form=new FormData(e.currentTarget);
        const value=(key:string)=>String(form.get(key)||"")||undefined;
        set({page:1,from:value("from"),to:value("to"),type:value("type"),created_by:value("created_by")});
      }}>
        <label>Dari tanggal<input className={field} name="from" type="date"/></label>
        <label>Sampai tanggal<input className={field} name="to" type="date"/></label>
        <label>Jenis<select className={field} name="type"><option value="">Semua jenis</option>
          {Object.entries(types).map(([key,text])=><option key={key} value={key}>{text}</option>)}</select></label>
        <label>ID pembuat<input name="created_by" type="number" min={1} className={field}/></label>
        <div className="flex gap-2"><Button type="submit">Terapkan</Button><Button variant="secondary" type="reset">Atur ulang</Button></div>
      </form>
    </details>
    {list.isPending && <Skeleton className="h-32"/>}
    {list.isError && <div role="alert" className="space-y-2"><p>Aktivitas gagal dimuat. Periksa filter dan akses Anda.</p>
      <Button variant="secondary" onClick={()=>list.refetch()}>Coba lagi</Button></div>}
    {data && !list.isError && <>
      {!data.data.length && <p className="py-4 text-center text-muted">Belum ada aktivitas yang sesuai.</p>}
      {grouped(data.data).map(([day,rows])=><div key={day}>
        <h3 className="mb-2 rounded-control bg-background px-2 py-1.5 text-xs font-semibold text-slate-600">{dayLabel(day)}</h3>
        <motion.div {...stagger} className="divide-y divide-border">{rows.map((row,index)=>{
          const Icon=icons[row.type??"other"];
          const due=row.follow_up_status && followUps[row.follow_up_status];
          const name=row.creator?.name??(row.created_by?"Pengguna #"+row.created_by:"Pembuat tidak diketahui");
          return <motion.article key={row.id} variants={item} custom={index} className="flex min-w-0 gap-2 py-3">
            <Avatar member={{id:row.created_by??0,name,avatar:row.creator?.avatar??null,division:null,creator:false}}/>
            <div className="min-w-0 flex-1 space-y-1 break-words">
              <div className="flex flex-wrap items-center gap-1 text-xs text-muted">
                <strong className="text-foreground">{name}</strong>
                {row.created_by && <span>#{row.created_by}</span>}
                {drawer?<ActivityTime row={row}/>:row.activity_time && <time>{row.activity_time.slice(0,5)} WIB</time>}
                {row.updated_at && row.created_at && row.updated_at!==row.created_at && <span>· Diedit</span>}
                {(allowed||context.kind==="global") && mayEdit(user,row) && <div className="ml-auto flex">
                  <button disabled={save.isPending} aria-label={"Edit "+row.title} className="p-2 hover:text-primary-dark" onClick={()=>open({action:"edit",row,revision:row.revision??undefined})}><Pencil size={15}/></button>
                  <button disabled={save.isPending} aria-label={"Hapus "+row.title} className="p-2 hover:text-rose-700" onClick={()=>open({action:"delete",row,revision:row.revision??undefined})}><Trash2 size={15}/></button>
                </div>}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted"><Icon size={14}/>{row.type?types[row.type]:"Aktivitas lama"}
                {row.target_id?" · Target #"+row.target_id:" · Pelanggan #"+row.customer_id}{row.task_id && " · Tugas #"+row.task_id}</div>
              <h4 className="font-semibold">{row.title}</h4>
              <p className="whitespace-pre-wrap">{row.description}</p>
              {row.outcome && <p className="whitespace-pre-wrap"><strong>Hasil · </strong>{row.outcome}</p>}
              {(row.follow_up_notes||row.follow_up_date) && <div className="space-y-1 text-xs">
                <strong>Tindak lanjut</strong> {row.follow_up_date && dayLabel(row.follow_up_date)}
                {due && <span className={"ml-1 inline-block rounded px-2 py-1 "+due[1]}>{due[0]}</span>}
                <p className="whitespace-pre-wrap">{row.follow_up_notes}</p>
              </div>}
              <Attachments row={row}/>
            </div>
          </motion.article>;
        })}</motion.div>
      </div>)}
      <Pagination page={filters.page} last={data.last_page} setPage={page=>set({...filters,page})}/>
    </>}
    </div>
    {drawer && allowed && <ActivityForm key={composer} user={user} context={context}
      selection={{action:"create",revision}} save={save} close={()=>{reset(n=>n+1);save.reset();}}/>}
    {selection && <ActivityForm user={user} context={context} selection={selection} save={save} close={deleted=>{
      if(deleted && data?.data.length===1 && filters.page>1) set({...filters,page:filters.page-1});
      open(undefined);
      save.reset();
    }}/>}
  </section>;
}
