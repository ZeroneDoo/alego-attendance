import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Failure } from "@/components/ui/Failure";
import { secondary } from "@/components/ui/Button";
import { LoadingRows } from "@/components/ui/Skeleton";
import { employeeSearch, type Filters } from "@/features/attendance/presentation/monitoring";
import { useEmployees } from "@/features/employee/presentation/hooks/useEmployees";
import { useDebounce } from "@/features/shared/presentation/hooks/useDebounce";

const field = "field min-w-0 px-3 py-2";

export default function EmployeePicker({ filters, close, choose, single }: {
  single?: boolean; filters: Filters; close: () => void; choose: (name: string, id?: number) => void;
}) {
  const [input, setInput] = useState("");
  const term = useDebounce(input.trim());
  const query = useEmployees(employeeSearch(filters, term));
  const employees = query.data?.pages.flatMap(p => p.data.data).filter(e => e.user.role === "employee");
  return <SearchPicker title="Pilih karyawan" label="Cari karyawan" close={close}
    input={input} setInput={setInput} choose={choose} single={single} query={query}
    loading={term !== input.trim() || query.isLoading}
    rows={employees?.map(e => ({id:Number(e.id), name:e.user.name, inactive:!e.user.is_active,
      hint:e.employee_code + " · " + (e.division?.name || "Tanpa divisi")}))}/>;
}

export function SearchPicker({ title, label, close, input, setInput, choose, single, loading, rows, query }: {
  title: string; label: string; close: () => void; input: string; setInput: (value: string) => void;
  choose: (name: string, id?: number) => void; single?: boolean; loading: boolean;
  rows?: { id: number; name: string; inactive?: boolean; hint: string }[];
  query: { isError: boolean; error: unknown; refetch: () => unknown; hasNextPage: boolean;
    isFetchingNextPage: boolean; fetchNextPage: () => unknown };
}) {
  return <Modal title={title} close={close}>
    <input type="search" aria-label={label} placeholder={label} maxLength={160}
      className={field + " w-full"} value={input} onChange={e => setInput(e.target.value)}/>
    {!single && <button className={secondary} onClick={() => choose("")}>Semua karyawan</button>}
    {loading ? <LoadingRows label="Mencari…" /> :
      query.isError ? <Failure error={query.error} retry={() => void query.refetch()}/> :
        <div className="divide-y divide-slate-100">
          {!rows?.length && <p role="status">Data tidak ditemukan.</p>}
          {rows?.map(e => <button key={e.id} className="block w-full rounded-lg p-2 text-left text-sm hover:bg-emerald-50"
            onClick={() => choose(e.name, e.id)}>
            {e.name} {e.inactive && "(Nonaktif)"}
            <span className="block text-xs text-slate-500">{e.hint}</span>
          </button>)}
          {query.hasNextPage && <button className={secondary} disabled={query.isFetchingNextPage}
            onClick={() => void query.fetchNextPage()}>Muat lagi</button>}
        </div>}
  </Modal>;
}
