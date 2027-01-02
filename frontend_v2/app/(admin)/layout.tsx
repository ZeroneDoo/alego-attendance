"use client";

import { watchSessionConnection } from "@/lib/api/session-connection";
import { usePageView } from "@/features/monitoring/usePageView";
import PasswordPage from "@/features/auth/presentation/components/PasswordPage";
import AccountContent from "@/components/layout/account-content";
import { Suspense, useEffect, useRef, useState } from "react";
import { useLogout } from "@/features/auth/presentation/hooks/useLogout";
import { Button } from "@/components/ui/button";
import { pageAccess } from "@/lib/navigation";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useQueryClient } from "@tanstack/react-query";
import AdminLayout from "@/components/layout/admin-layout";
import QueryProvider from "@/providers/QueryProvider";
import { useMe, CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import UnauthorizedPage from "@/features/dashboard/presentation/UnauthorizedPage";
import { ApiError } from "@/lib/types/api-error";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [offline, setOffline] = useState(false);
  const cache = useQueryClient();
  useEffect(() => watchSessionConnection(() => {
    setOffline(true);
    cache.clear();
  }), [cache]);
  if (offline) return <p role="status" className="p-6">Periksa koneksi Anda.</p>;
  return (
    <Suspense fallback={<AccountContent>{null}</AccountContent>}>
      <AdminRoute>{children}</AdminRoute>
    </Suspense>
  );
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const me = useMe();
  const viewer = me.data;
  usePageView(path, viewer?.profile_ready && !viewer.must_change_password &&
    pageAccess(path, viewer.role) === "available" ? viewer.id : undefined);
  const logout = useLogout();
  const cache = useQueryClient();

  useEffect(() => {
    function refresh() { void cache.invalidateQueries({queryKey:["auth","me"]}); }
    window.addEventListener("alego:access-changed",refresh);
    return ()=>window.removeEventListener("alego:access-changed",refresh);
  },[cache]);

  useEffect(()=>{
    if(me.data?.must_change_password && path!=="/password") window.history.replaceState(null,"","/password");
  },[me.data?.must_change_password,path]);

  const previousPath=useRef(path);
  useEffect(()=>{
    if(previousPath.current!==path){
      previousPath.current=path;
      void cache.invalidateQueries({queryKey:["auth","me"]});
    }
  },[path,cache]);

  useEffect(()=>{
    if(me.error instanceof ApiError && me.error.status===401){
      cache.clear();
      void signOut({callbackUrl:"/login?error=SessionRequired"});
    }
  },[cache,me.error]);

  // Keep the route segment mounted for Next.js validation. AccountContent
  // renders only its loading state until this layout supplies CurrentUser.
  if (me.isPending) return me.isPaused ? <p role="status" className="p-6">Periksa koneksi Anda.</p> : children;
  if (me.isError) {
    const denied = me.error instanceof ApiError && me.error.status === 401;
    return (
      <section role="alert" className="m-6 rounded-2xl bg-white p-5 shadow-sm">
        <p>{denied ? "Sesi berakhir atau akses akun ditolak." : "Data akun gagal dimuat."}</p>
        <button className="mt-3 cursor-pointer rounded-xl bg-primary px-4 py-2 text-sm text-white"
          onClick={() => {
            if (!denied) return void me.refetch();
            cache.clear();
            void signOut({ callbackUrl: "/login" });
          }}>
          {denied ? "Masuk kembali" : "Coba lagi"}
        </button>
      </section>
    );
  }

  const user = me.data;
  if (user.must_change_password || (path==="/password" && user.can_change_password)) {
    return <PasswordPage key={user.id} requiredChange={!!user.must_change_password}/>;
  }
  if (!user.profile_ready) return <main className="grid min-h-dvh place-items-center bg-background p-4">
    <section className="space-y-4 rounded-2xl border border-border bg-card p-panel shadow-xs">
      <h1 className="text-section font-semibold">Profil belum tersedia</h1>
      <p className="max-w-sm text-sm text-muted">Profil Anda belum lengkap atau diarsipkan. Hubungi Admin untuk memperbarui profil.</p>
      <div className="flex flex-wrap gap-2"><Button disabled={me.isFetching} onClick={()=>void me.refetch()}>Periksa status</Button>
      <Button variant="secondary" disabled={logout.isPending} onClick={()=>logout.mutate(undefined,{onSettled:()=>location.replace("/login")})}>Keluar</Button></div>
    </section>
  </main>;
  const access = pageAccess(path, user.role);

  return (
    <AdminLayout user={user}>
      <QueryProvider key={user.id + ":" + user.role}>
        <CurrentUser.Provider value={user}>
          {access === "available" ? children : <UnauthorizedPage pending={access === "pending"} />}
        </CurrentUser.Provider>
      </QueryProvider>
    </AdminLayout>
  );
}
