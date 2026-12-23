"use client";

import type {Mode} from "@/lib/identity";
import {useContext,useState,useEffect} from "react";
import {motion} from "motion/react";
import {Eye, Pencil, Plus, Shield, SlidersHorizontal, UserCheck, UserMinus, Users, UserRoundCheck, UserRoundX} from "lucide-react";
import {toast} from "sonner";
import {CurrentUser} from "@/features/auth/presentation/hooks/useMe";
import {useDebounce} from "@/features/shared/presentation/hooks/useDebounce";
import {Button,primary,secondary} from "@/components/ui/Button";
import {Modal} from "@/components/ui/Modal";
import {Failure} from "@/components/ui/Failure";
import {LoadingRows} from "@/components/ui/Skeleton";
import {usePatterns} from "@/components/ui/motion";
import {labels,type Role,type Change,type Account} from "../../data/types/account";
import {useAccounts,useAccount,useChangeAccount} from "../hooks/useAccounts";

const titles={identity:"Ganti email login",unlink:"Reset tautan Google",create:"Daftarkan akun",edit:"Edit akun",detail:"Detail akun",role:"Ubah peran",deactivate:"Nonaktifkan akun",reactivate:"Aktifkan akun"};
type Dialog={action:"create"}|{action:Exclude<keyof typeof titles,"create">;account:Account};
const field="field w-full px-3";
const roleOptions=(privileged:boolean)=>Object.entries(labels)
  .filter(([key])=>privileged||key==="employee"||key==="admin")
  .map(([key,label])=><option key={key} value={key}>{label}</option>);

function methodLabel(account:Account){
  if(account.auth_method==="credentials")return "Credentials · "+({temporary:"Wajib ganti kata sandi",permanent:"Permanen",missing:"Belum diatur",expired:"Kedaluwarsa"}[account.password_status??"missing"]);
  return account.google_linked?"Google tertaut":"Menunggu tautan Google";
}

function Profile({account}:{account:Account}){
  return <span className="text-xs text-muted">{account.profile_ready===null?"—":account.profile_ready?"Lengkap":"Belum siap"}</span>;
}

export default function AccountsPage({mode}:{mode:Mode|null}){
  const user=useContext(CurrentUser)!;
  const privileged=user.role==="super_admin";
  const [page,setPage]=useState(1);
  const [term,setTerm]=useState("");
  const [role,setRole]=useState("");
  const [status,setStatus]=useState("");
  const [expanded,toggle]=useState(false);
  const [dialog,open]=useState<Dialog|null>(null);
  const search=useDebounce(term,300);
  const {data,error,isPending,refetch}=useAccounts(user.id,{page,search:search.trim()||undefined,role:role||undefined,status:status||undefined});
  const {fadeUp,collapse,press,stagger,item}=usePatterns();
  const list=data?.accounts;
  const stats=[
    {label:"Total akun",count:list?.total,Icon:Users,color:"bg-blue-50 text-blue-700"},
    {label:"Aktif",count:data?.active,Icon:UserRoundCheck,color:"bg-pale-green text-primary-dark"},
    {label:"Nonaktif",count:data?.inactive,Icon:UserRoundX,color:"bg-slate-100 text-slate-600"}
  ];
  return <motion.main {...fadeUp} className="min-w-0 space-y-4 text-sm">
    {user.can_change_password&&privileged&&<a className="text-primary-dark font-medium" href="/password">Ganti kata sandi saya</a>}
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="page-title">Manajemen Akun</h1>
        <p className="mt-1 text-muted">Kelola identitas dan akses {privileged?"pengguna":"Admin dan Karyawan"}.</p></div>
      <motion.button {...press} className={primary} onClick={()=>open({action:"create"})}><Plus size={16}/>Daftarkan akun</motion.button>
    </header>
    <motion.div {...stagger} className="grid grid-cols-3 gap-2 sm:gap-4">
      {stats.map(({label,count,Icon,color},i)=><motion.section key={label} variants={item} custom={i} className="panel flex flex-wrap-reverse items-center justify-between gap-2 p-2 sm:p-panel">
        <div><h2 className="text-xs text-muted sm:text-label">{label}</h2><strong className="text-2xl font-semibold tabular-nums">{count??"—"}</strong></div>
        <span className={"rounded-control p-2 "+color}><Icon size={18}/></span>
      </motion.section>)}
    </motion.div>
    <section className="panel overflow-hidden">
      <div className="flex flex-wrap gap-2 p-4">
        <input type="search" className="field min-w-0 flex-1 px-3" aria-label="Cari akun" placeholder="Cari nama atau email" value={term} onChange={e=>{setTerm(e.target.value);setPage(1)}}/>
        <motion.button {...press} className={secondary} aria-expanded={expanded} onClick={()=>toggle(!expanded)}><SlidersHorizontal size={15}/>Filter{role||status?" •":""}</motion.button>
      </div>
      {expanded&&<motion.div {...collapse} className="grid gap-2 overflow-hidden px-4 sm:grid-cols-2">
        <select aria-label="Filter peran" value={role} onChange={e=>{setRole(e.target.value);setPage(1)}} className={field+" mb-3"}><option value="">Semua peran</option>{roleOptions(privileged)}</select>
        <select aria-label="Filter status" value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}} className={field+" mb-3"}><option value="">Semua status</option><option value="active">Aktif</option><option value="inactive">Nonaktif</option></select>
      </motion.div>}
      {isPending?<LoadingRows label="Memuat akun"/>:error?<div className="px-4"><Failure error={error} retry={()=>void refetch()}/></div>:!list?.data.length?
        <p className="p-panel text-center text-muted">Tidak ada akun yang sesuai.</p>:
        <table className="w-full text-left max-lg:block">
          <thead className="border-y border-border bg-background text-xs text-muted max-lg:hidden"><tr>{["Pengguna","Peran","Status","Profil","Tindakan"].map(label=><th className="px-4 py-3 font-medium last:text-right" key={label}>{label}</th>)}</tr></thead>
          <tbody className="divide-y divide-border max-lg:block">{list.data.map(account=>{
            const self=account.id===user.id;
            const actions=[{action:"detail",Icon:Eye},{action:"edit",Icon:Pencil},
              ...(privileged&&!self?[{action:"role" as const,Icon:Shield}]:[]),
              ...(!self?[account.is_active?{action:"deactivate" as const,Icon:UserMinus}:{action:"reactivate" as const,Icon:UserCheck}]:[])] as const;
            return <tr key={account.id} className="max-lg:flex max-lg:flex-wrap max-lg:items-center max-lg:gap-2 max-lg:p-4 [&>td]:lg:px-4 [&>td]:lg:py-3">
              <td className="break-all max-lg:w-full"><strong className="font-medium">{account.name}</strong><p className="text-xs text-muted">{account.email}</p></td>
              <td>{labels[account.role]}<p className="mt-1 text-xs text-muted">{methodLabel(account)}</p></td>
              <td><span className={"rounded-md px-2 py-1 text-xs font-medium "+(account.is_active?"bg-pale-green text-primary-dark":"bg-slate-100 text-slate-600")}>{account.is_active?"Aktif":"Nonaktif"}</span></td>
              <td><Profile account={account}/></td>
              <td className="max-lg:w-full"><div className="flex gap-1 lg:justify-end">{actions.map(({action,Icon})=><motion.button {...press} className="icon-control" key={action} title={titles[action]} aria-label={titles[action]+" "+account.name} onClick={()=>open({action,account})}><Icon size={16}/></motion.button>)}</div></td>
            </tr>
          })}</tbody>
        </table>}
      {list && (page>1||list.last_page>1)&&<footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border p-3">
        <Button variant="secondary" disabled={page===1} onClick={()=>setPage(page-1)}>Sebelumnya</Button>
        <span>{page} / {list.last_page}</span>
        <Button variant="secondary" disabled={page>=list.last_page} onClick={()=>setPage(page+1)}>Berikutnya</Button>
      </footer>}
    </section>
    {dialog&&<AccountDialog key={user.id+":"+dialog.action} mode={mode} open={open} dialog={dialog} close={()=>open(null)}/>}
  </motion.main>;
}

function AccountDialog({dialog,close,mode,open}:{dialog:Dialog;close:()=>void;mode:Mode|null;open:(next:Dialog)=>void}){
  const user=useContext(CurrentUser)!;
  const {action}=dialog;
  const target="account" in dialog?dialog.account:null;
  const detail=useAccount(user.id,action==="detail"?target?.id:undefined);
  const [temporary,deliver]=useState("");
  const change=useChangeAccount(deliver);
  useEffect(()=>{
    if(!temporary)return;
    const clear=()=>close();
    window.addEventListener("pagehide",clear);
    const channel=typeof BroadcastChannel!=="undefined"?new BroadcastChannel("next-auth"):null;
    if(channel)channel.onmessage=event=>{if(event.data?.event==="session")clear()};
    return ()=>{window.removeEventListener("pagehide",clear);channel?.close()};
  },[temporary,close]);
  const {press}=usePatterns();
  const [secret]=useState(()=>action==="create"&&mode!=="google"&&mode!=="hybrid"?Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>b.toString(16).padStart(2,"0")).join(""):"");
  const [show,reveal]=useState(false);
  const [name,setName]=useState(target?.name??"");
  const [email,setEmail]=useState(target?.email??"");
  const [role,setRole]=useState<Role>(target?.role??"employee");
  const identity={name:name.trim(),email:email.trim()};
  function submit(){
    if(action==="detail"||change.isPending)return;
    const input:Change=action==="create"?{action,...identity,role,password:secret||undefined}
      :action==="edit"?{action,name:identity.name,id:target!.id}
      :action==="identity"?{action,email:identity.email,id:target!.id,confirm:true}
      :action==="unlink"?{action,id:target!.id,confirm:true}
      :action==="role"?{action,id:target!.id,role,confirm:mode==="hybrid"?true:undefined}
      :{action,id:target!.id};
    change.mutate(input,{onSuccess:account=>{
      if(mode==="hybrid" && role==="super_admin" && (action==="create"||action==="role"))return;
      toast.success("Data akun tersimpan.");
      close();
      if(account.id===user.id) location.reload();
    }});
  }
  if(temporary)return <Modal title="Kata sandi sementara" close={close}>
    <div className="grid gap-4 text-sm"><p>Hanya tersedia sekali selama dialog ini terbuka. Serahkan langsung kepada pemilik melalui kanal aman. Berlaku 24 jam.</p>
    <code className="break-all rounded-control bg-background p-3 select-all">{temporary}</code>
    <Button onClick={close}>Sudah diserahkan</Button></div></Modal>;
  return <Modal title={titles[action]} close={close} busy={change.isPending}>
    {action==="detail"?detail.isPending?<LoadingRows label="Memuat identitas"/>:detail.error?<Failure error={detail.error} retry={()=>void detail.refetch()}/>:
      <div className="space-y-2 break-all text-sm"><strong>{detail.data.name}</strong><p>{detail.data.email}</p><p>{labels[detail.data.role]} · {detail.data.is_active?"Aktif":"Nonaktif"}</p><p>Profil <Profile account={detail.data}/></p>
        <p>{methodLabel(detail.data)}</p>
        <p>Login terakhir · {detail.data.last_login_at ? detail.data.last_login_at+" WIB" : "Belum tercatat"}</p>
        {detail.data.id!==user.id&&detail.data.auth_method!=="credentials"&&<div className="flex flex-wrap gap-2 pt-3">
          <Button variant="secondary" onClick={()=>open({action:"identity",account:detail.data})}>Ganti email login</Button>
          {detail.data.google_linked&&<Button variant="secondary" onClick={()=>open({action:"unlink",account:detail.data})}>Reset tautan Google</Button>}
        </div>}
      </div>:
    <form className="grid gap-4 text-sm" onSubmit={e=>{e.preventDefault();submit()}}>
      {action==="create"||action==="edit"?<>
        <label className="grid gap-1">Nama<input className={field} required maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label>
        <label className="grid gap-1">Email<input readOnly={action==="edit"} className={field} required type="email" maxLength={100} value={email} onChange={e=>setEmail(e.target.value)}/></label>
      </>:<p className="break-all">{target?.name} · {target?.email}</p>}
      {(action==="create"||action==="role")&&<label className="grid gap-1">Peran<select className={field} value={role} onChange={e=>setRole(e.target.value as Role)}>{roleOptions(user.role==="super_admin")}</select></label>}
      {action==="identity"&&<label className="grid gap-1">Email login baru<input type="email" required maxLength={100} className={field} value={email} onChange={e=>setEmail(e.target.value)}/></label>}
      {(action==="identity"||action==="unlink")&&<label className="flex items-start gap-2 rounded-control bg-amber-50 p-3 text-amber-950">
        <input required type="checkbox"/>Saya sudah memverifikasi pemilik. Semua sesi akan dicabut dan akun harus ditautkan ulang melalui Google.
      </label>}
      {action==="role"&&mode==="hybrid"&&<label><input type="checkbox" required key={role}/> Saya menyetujui pencabutan sesi dan perubahan akses. {role==="super_admin"?"Tautan Google dihapus dan kata sandi sementara dibuat.":target?.role==="super_admin"?"Saya telah memeriksa alamat Google tujuan. Login berikutnya wajib melalui Google.":""}</label>}
      {action==="create"&&mode==="hybrid"&&role==="super_admin"?<p>Kata sandi sementara akan tampil sekali setelah pendaftaran.</p>:action==="create"&&(mode==="google"||mode==="hybrid")?<p className="text-muted">Gunakan alamat Gmail atau Google Workspace milik pengguna. Tautan dibuat saat login Google pertama.</p>:action==="create"?<div className="min-w-0 space-y-2 rounded-control bg-background p-3">
        <label className="block">Kata sandi awal<input className={field} type={show?"text":"password"} readOnly autoComplete="new-password" value={secret} onFocus={e=>e.target.select()}/></label>
        <button type="button" className="font-medium text-primary-dark" onClick={()=>reveal(!show)}>{show?"Sembunyikan":"Tampilkan"}</button>
        <p className="text-xs text-muted">Simpan di pengelola kata sandi sebelum mendaftar. Setelah berhasil, bagikan hanya kepada pemilik melalui kanal aman.</p>
        <label className="flex items-start gap-2"><input type="checkbox" required/>Kata sandi sudah disimpan</label>
      </div>:<p className="text-muted">{action==="reactivate"?"Pemilik perlu login kembali.":"Perubahan akan mengakhiri sesi akun ini. Riwayat tetap tersimpan."}</p>}
      {mode==="hybrid"&&role==="super_admin"&&(change.error||change.isSuccess)&&<p role="alert">Jika kata sandi tidak diterima, periksa akun dan gunakan pemulihan server. Jangan ulangi transaksi.</p>}
      {change.error&&<Failure error={change.error}/>}
      <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
        <Button variant="secondary" disabled={change.isPending} onClick={close}>Batal</Button>
        <motion.button {...press} className={primary} disabled={!mode||change.isPending||(action==="identity"&&email.trim().toLowerCase()===target?.email.toLowerCase())||(action==="role"&&role===target?.role)} type="submit">{change.isPending?"Menyimpan…":action==="edit"?"Simpan":titles[action]}</motion.button>
      </div>
    </form>}
  </Modal>;
}
