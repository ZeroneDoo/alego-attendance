"use client";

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
  const path = usePathname();
  const me = useMe();
  const cache = useQueryClient();

  // Keep the route segment mounted for Next.js validation. AccountContent
  // renders only its loading state until this layout supplies CurrentUser.
  if (me.isPending) return me.isPaused ? <p role="status" className="p-6">Periksa koneksi Anda.</p> : children;
  if (me.isError) {
    const denied = me.error instanceof ApiError && [401, 403].includes(me.error.status);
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
