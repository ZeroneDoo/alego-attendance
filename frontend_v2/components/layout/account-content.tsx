"use client";

import Brand from "@/components/layout/Brand";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { useContext, type ReactNode } from "react";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";

export default function AccountContent({ children }: { children: ReactNode }) {
  const user = useContext(CurrentUser);
  return user ? children : <LoadingRegion label="Memuat akun..." className="flex min-h-screen gap-3 bg-white p-3">
    <div className="hidden w-[228px] shrink-0 space-y-8 rounded-[20px] bg-[var(--sidebar-bg)] p-5 lg:block">
      <Brand />
      {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-5 w-3/4" />)}
    </div>
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <div className="flex h-16 items-center justify-between rounded-[15px] bg-[var(--bg)] px-5">
        <div className="lg:hidden"><Brand /></div>
        <Skeleton className="hidden h-9 w-1/3 lg:block" /><Skeleton className="size-10 rounded-full" />
      </div>
      <div className="flex-1 space-y-6 rounded-2xl bg-[var(--bg)] p-5">
        <Skeleton className="h-7 w-1/3" /><Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    </div>
  </LoadingRegion>;
}
