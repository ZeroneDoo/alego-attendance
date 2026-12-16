import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Failure } from "@/components/ui/Failure";
import { secondary } from "@/components/ui/Button";
import { LoadingRows } from "@/components/ui/Skeleton";
import { employeeSearch, type Filters } from "@/features/attendance/presentation/monitoring";
import { useEmployees } from "@/features/employee/presentation/hooks/useEmployees";
import { useDebounce } from "@/features/shared/presentation/hooks/useDebounce";

const field = "min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:ring-2 focus:ring-emerald-600";

export default function EmployeePicker({ filters, close, choose }: {
  filters: Filters; close: () => void; choose: (name: string, id?: number) => void;
}) {
  const [input, setInput] = useState("");
  const term = useDebounce(input.trim());
  const query = useEmployees(employeeSearch(filters, term));
  const employees = query.data?.pages.flatMap(p => p.data.data).filter(e => e.user.role === "employee");
  return <Modal title="Pilih karyawan" close={close}>
    <input type="search" aria-label="Cari karyawan" placeholder="Cari nama atau kode karyawan"
      className={field + " w-full"} value={input} onChange={e => setInput(e.target.value)}/>
    <button className={secondary} onClick={() => choose("")}>Semua karyawan</button>
    {term !== input.trim() || query.isLoading ? <LoadingRows label="Mencari karyawan…" /> :
      query.isError ? <Failure error={query.error} retry={() => void query.refetch()}/> :
        <div className="divide-y divide-slate-100">
          {!employees?.length && <p role="status">Karyawan tidak ditemukan.</p>}
          {employees?.map(e => <button key={e.id} className="block w-full rounded-lg p-2 text-left text-sm hover:bg-emerald-50"
            onClick={() => choose(e.user.name, Number(e.id))}>
            {e.user.name} {!e.user.is_active && "(Nonaktif)"}
            <span className="block text-xs text-slate-500">{e.employee_code} · {e.division?.name || "Tanpa divisi"}</span>
          </button>)}
          {query.hasNextPage && <button className={secondary} disabled={query.isFetchingNextPage}
            onClick={() => void query.fetchNextPage()}>Muat lagi</button>}
        </div>}
  </Modal>;
}
