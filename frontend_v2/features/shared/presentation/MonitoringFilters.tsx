import { useState, type ReactNode } from "react";
import { ChevronDown, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { secondary } from "@/components/ui/Button";
import { Failure } from "@/components/ui/Failure";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { usePatterns } from "@/components/ui/motion";
import type { Filters } from "@/features/attendance/presentation/monitoring";
import { useDivisions } from "@/features/division/presentation/hooks/useDivisions";
import EmployeePicker from "./EmployeePicker";

export const field = "field min-w-0 max-w-full px-3 py-2";

export default function MonitoringFilters({ filters, filter, reset, date, children, statusActive }: {
  filters: Filters; filter: (changes: Partial<Filters>) => void; reset: () => void;
  date: ReactNode; children?: ReactNode; statusActive?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [picker, setPicker] = useState(false);
  const [name, setName] = useState("");
  const { collapse, press } = usePatterns();
  const divisions = useDivisions({ status: "all", per_page: 20 });
  const count = [filters.division_id, filters.account_status === "all", statusActive].filter(Boolean).length;

  return <div className="m-3 rounded-card border border-border bg-background p-3 sm:m-4">
    <div className="flex flex-wrap items-center gap-2">
      <motion.button {...press} aria-label="Pilih karyawan" className="field flex min-w-0 flex-auto cursor-pointer items-center gap-2 px-3 text-slate-600 max-sm:w-full"
        onClick={() => setPicker(true)}>
        <Search size={16} className="shrink-0" />
        <span className="truncate">{filters.employee_id ? name : "Cari karyawan"}</span>
      </motion.button>
      {date}
      <motion.button {...press} className={secondary + " aria-expanded:border-primary aria-expanded:text-primary-dark max-sm:grow"}
        aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <SlidersHorizontal size={16} /> Filter{count > 0 && " (" + count + ")"}
        <ChevronDown size={15} className={"transition-transform " + (expanded ? "rotate-180" : "")} />
      </motion.button>
    </div>
    <div inert={!expanded}>
      <AnimatePresence initial={false}>
        {expanded && <motion.div {...collapse} className="overflow-hidden">
          <div className="mt-3 grid items-end gap-3 border-t border-border px-1 pt-3 pb-1 text-label font-medium sm:grid-cols-2 xl:flex [&>label]:grid [&>label]:min-w-0 [&>label]:flex-1 [&>label]:gap-1">
            <label>Divisi
              {divisions.isLoading ? <LoadingRegion label="Memuat divisi"><Skeleton className="h-10" /></LoadingRegion> :
                <select className={field} disabled={divisions.isPending} value={filters.division_id ?? ""}
                  onChange={e => filter({ division_id: Number(e.target.value) || undefined })}>
                  <option value="">Semua divisi</option>
                  {divisions.data?.pages.flatMap(p => p.data.data).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>}
            </label>
            {children}
            <label>Status akun
              <select className={field} value={filters.account_status}
                onChange={e => filter({ account_status: e.target.value === "all" ? "all" : "active" })}>
                <option value="active">Akun aktif</option><option value="all">Semua status akun</option>
              </select>
            </label>
            <motion.button {...press} className={secondary} onClick={reset}><RotateCcw size={15} />Atur ulang</motion.button>
          </div>
          {divisions.hasNextPage && <button className={secondary} disabled={divisions.isFetchingNextPage}
            onClick={() => void divisions.fetchNextPage()}>Muat divisi lainnya</button>}
          {divisions.isError && <Failure error={divisions.error} retry={() => void divisions.refetch()} />}
        </motion.div>}
      </AnimatePresence>
    </div>
    {picker && <EmployeePicker filters={filters} close={() => setPicker(false)} choose={(label, id) => {
      filter({ employee_id: id }); setName(label); setPicker(false);
    }} />}
  </div>;
}
