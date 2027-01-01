"use client";

import { WeekPanel, HolidayPanel } from "./CalendarPanels";
import { Clock, Save, Settings } from "lucide-react";
import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import { primary, secondary } from "@/components/ui/button";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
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
  const { press } = usePatterns();
  const user = useContext(CurrentUser);
  const allowed = user?.is_active && (user.role === "super_admin" || user.role === "admin");
  const [tab, setTab] = useState("Jam Kerja");
  const queryKey = ["work-schedule", user?.id];
  const cache = useQueryClient();
  const query = useQuery({ queryKey, queryFn: scheduleRepository.get, enabled: allowed && tab === 'Jam Kerja', retry: false });
  const [draft, setDraft] = useState<Hours>();
  const save = useMutation({
    mutationFn: scheduleRepository.update, retry: false,
    onSuccess: async schedule => {
      await cache.cancelQueries({ queryKey });
      cache.setQueryData(queryKey, schedule);
      await cache.invalidateQueries({ queryKey: ["daily-reports", user?.id] });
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
    <Breadcrumb icon={Settings} group="Sistem" title="Pengaturan" />
    <div role="group" aria-label="Bagian pengaturan" className="flex w-fit max-w-full gap-1 rounded-xl border border-border bg-card p-1 shadow-sm">
      {["Jam Kerja", "Hari Kerja", "Hari Libur"].map(name =>
        <motion.button key={name} {...press} aria-pressed={name === tab} disabled={save.isPending}
          className={"cursor-pointer rounded-control px-2 py-2 text-xs font-medium sm:px-4 sm:text-sm " +
            (name === tab ? "bg-pale-green text-primary-dark" : "text-muted hover:bg-background")}
          onClick={() => setTab(name)}>{name}</motion.button>)}
    </div>
    {tab === "Hari Kerja" ? <WeekPanel user={user.id} /> : tab === "Hari Libur" ? <HolidayPanel user={user.id} /> :
    <section className="panel max-w-2xl space-y-5 p-4 sm:p-panel">
      <header>
        <h2 className="flex items-center gap-2 text-section font-semibold"><span className="rounded-control bg-pale-green p-2 text-primary-dark"><Clock size={18} /></span>Jadwal kerja</h2>
        <p className="mt-1 text-sm text-slate-600">Jam kerja tidak membatasi absensi.</p>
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
        <p className="rounded-control bg-background p-3 text-label">Zona waktu · {current.timezone} (WIB)</p>
        <div className={grid}>{fields.map(([key, label]) => <label key={key} className="min-w-0 text-label font-medium">
          {label}
          <input type="time" required disabled={save.isPending} value={hours[key]}
            className="field mt-2 w-full min-w-0 px-3"
            onChange={event => {
              save.reset();
              setDraft({ ...hours, [key]: event.target.value });
            }} />
        </label>)}</div>
        {(error || save.isError) && <p role="alert" className="whitespace-pre-line text-red-700">{error || save.error?.message}</p>}
        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          <button type="button" disabled={!changed || save.isPending} className={secondary}
            onClick={() => { setDraft(undefined); save.reset(); }}>Batal</button>
          <motion.button {...press} disabled={!changed || !!error || save.isPending}
            className={primary}>
            <Save size={16} />
            {save.isPending ? "Menyimpan…" : "Simpan perubahan"}
          </motion.button>
        </div>
      </form> : <p role="alert">Jadwal belum tersedia. Periksa koneksi Anda.</p>}
    </section>}
  </div>;
}
