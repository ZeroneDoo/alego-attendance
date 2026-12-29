"use client";

import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/input";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/types/api-error";
import { bffRequest } from "@/lib/api/bff-client";
import { useLogout } from "../hooks/useLogout";

function PasswordField({name,label}:{name:string;label:string}) {
  const [visible,toggle]=useState(false);
  const current=name==="current_password";
  return <FormField id={name} label={label} required>
    {attributes => <div className="relative">
      <Input {...attributes} name={name} className="pr-12"
        minLength={current?undefined:8} type={visible?"text":"password"}
        autoComplete={current?"current-password":"new-password"}/>
      <button type="button" aria-label={(visible?"Sembunyikan ":"Tampilkan ")+label}
        className="icon-control absolute right-1 top-1/2 -translate-y-1/2" onClick={()=>toggle(!visible)}>
        {visible?<EyeOff size={16}/>:<Eye size={16}/>}
      </button>
    </div>}
  </FormField>;
}

export default function PasswordPage({requiredChange}:{requiredChange:boolean}) {
  const logout=useLogout();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(busy||logout.isPending)return;
    const form=event.currentTarget;
    setError("");
    setBusy(true);
    try {
      await bffRequest("auth/password",{method:"POST",body:JSON.stringify(Object.fromEntries(new FormData(form)))});
      form.reset();
      await signOut({callbackUrl:"/login"});
    } catch(e) {
      if(e instanceof ApiError && e.status===422) setError(Object.values(e.errors??{}).flat()[0]??e.message);
      else if(e instanceof ApiError && e.status===429) setError("Terlalu banyak percobaan. Tunggu satu menit.");
      else {
        form.reset();
        setError("Hasil belum terkonfirmasi. Silakan keluar dan masuk kembali untuk memeriksa akses.");
      }
      setBusy(false);
    }
  }
  return <main className="grid min-h-dvh place-items-center bg-background p-4 text-sm">
    <form className="panel w-full max-w-md space-y-4 p-panel" onSubmit={submit}>
      <LockKeyhole className="rounded-control bg-pale-green p-2 text-primary-dark" size={40}/>
      <h1 className="page-title">Ganti kata sandi</h1>
      <p className="text-muted">{requiredChange?"Ganti kata sandi sementara untuk membuka akses. ":""}Gunakan minimal 8 karakter dan maksimal 72 byte. Setelah disimpan, semua perangkat harus masuk kembali.</p>
      <PasswordField name="current_password" label={requiredChange?"Kata sandi sementara":"Kata sandi saat ini"}/>
      <PasswordField name="password" label="Kata sandi baru"/>
      <PasswordField name="password_confirmation" label="Konfirmasi kata sandi baru"/>
      {error&&<p role="alert" className="text-rose-700">{error}</p>}
      <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4">
        <Button type="button" variant="secondary" disabled={busy||logout.isPending} onClick={()=>logout.mutate(undefined,{onSettled:()=>location.replace("/login")})}>Keluar</Button>
        <Button type="submit" disabled={busy||logout.isPending}>{busy?"Menyimpan…":"Simpan kata sandi"}</Button>
      </div>
      {!requiredChange&&<a className="block text-primary-dark" href="/dashboard">Kembali ke dashboard</a>}
    </form>
  </main>;
}
