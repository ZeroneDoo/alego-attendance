"use client";

import { useContext, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { scheduleRepository } from "../data/repositories/work-schedule.repository";
import { validateHours, type Hours } from "../data/types/work-schedule.type";

const fields = [["start_time", "Jam mulai"], ["end_time", "Jam selesai"]] as const;
const grid = "grid gap-4 sm:grid-cols-2";

export default function WorkSchedulePage() {
  const user = useContext(CurrentUser);
  const allowed = user?.is_active && user.role === "super_admin";
  const queryKey = ["work-schedule", user?.id];
  const cache = useQueryClient();
  const query = useQuery({ queryKey, queryFn: scheduleRepository.get, enabled: allowed, retry: false });
  const [draft, setDraft] = useState<Hours>();
  const save = useMutation({
    mutationFn: scheduleRepository.update, retry: false,
    onSuccess: async schedule => {
      await cache.cancelQueries({ queryKey });
      cache.setQueryData(queryKey, schedule);
      setDraft(undefined);
      toast.success("Jadwal kerja disimpan.");
    },
  });
  if (!allowed) return <p role="alert">Akses ditolak.</p>;
  const current = query.data;
  const hours = draft ?? current;
  const error = hours && validateHours(hours);
  const changed = hours && fields.some(([key]) => hours[key] !== current?.[key]);

  return <div className="space-y-5">
    <h1 className="text-2xl font-bold">Pengaturan</h1>
    <section className="max-w-2xl space-y-5 rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-6">
      <header>
        <h2 className="font-semibold">Jadwal kerja</h2>
        <p className="mt-1 text-sm text-slate-600">Berlaku untuk seluruh karyawan. Jam kerja tidak membatasi absensi.</p>
      </header>
      {query.isError ? <div role="alert" className="text-sm">
        <p>{query.error.message}</p>
        <button className="cursor-pointer disabled:cursor-default mt-3 font-semibold text-primary" disabled={query.isFetching}
          onClick={() => void query.refetch()}>Coba lagi</button>
      </div> : query.isLoading ? <LoadingRegion label="Memuat jadwal kerja" className="space-y-5">
        <Skeleton className="h-5 w-44" />
        <div className={grid}>{fields.map(([key]) => <div key={key} className="space-y-2">
          <Skeleton className="h-5 w-24" /><Skeleton className="h-11" />
        </div>)}</div>
        <Skeleton className="ml-auto h-10 w-40" />
      </LoadingRegion> : current && hours ? <form className="space-y-5 text-sm" onSubmit={event => {
        event.preventDefault();
        if (changed && !error && !save.isPending) save.mutate(hours);
      }}>
        <p>Zona waktu · {current.timezone} (WIB)</p>
        <div className={grid}>{fields.map(([key, label]) => <label key={key} className="min-w-0 font-medium">
          {label}
          <input type="time" required disabled={save.isPending} value={hours[key]}
            className="mt-2 h-11 w-full min-w-0 rounded-xl border border-slate-200 px-3 focus:ring-2 focus:ring-emerald-600"
            onChange={event => {
              save.reset();
              setDraft({ ...hours, [key]: event.target.value });
            }} />
        </label>)}</div>
        {(error || save.isError) && <p role="alert" className="whitespace-pre-line text-red-700">{error || save.error?.message}</p>}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" disabled={!changed || save.isPending} className="cursor-pointer disabled:cursor-default px-2 disabled:opacity-50"
            onClick={() => { setDraft(undefined); save.reset(); }}>Batal</button>
          <button disabled={!changed || !!error || save.isPending}
            className="cursor-pointer disabled:cursor-default rounded-xl bg-primary px-4 py-2.5 font-medium text-white disabled:opacity-50">
            {save.isPending ? "Menyimpan…" : "Simpan perubahan"}
          </button>
        </div>
      </form> : <p role="alert">Jadwal belum tersedia. Periksa koneksi Anda.</p>}
    </section>
  </div>;
}
