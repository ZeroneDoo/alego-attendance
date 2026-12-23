"use client";

import { signOut } from "next-auth/react";
import { ApiError } from "@/lib/types/api-error";

export function Failure({ error, retry }: { error: unknown; retry?: () => void }) {
  const api = error instanceof ApiError ? error : null;
  const expired = api?.status === 401;
  const details = Object.values(api?.errors ?? {}).flat().join(" ");
  const message = expired ? "Sesi berakhir." : api?.status === 403 ? "Akses ditolak." :
    details || api?.message || "Permintaan gagal. Periksa koneksi Anda.";
  return <div role="alert" className="py-2 text-sm text-rose-700">
    {message} {expired ? <button className="underline" onClick={() => void signOut({ callbackUrl: "/login" })}>Masuk kembali</button>
      : retry && <button className="underline" onClick={retry}>Coba lagi</button>}
  </div>;
}
