import { Button } from "@/components/ui/Button";
import { Failure } from "@/components/ui/Failure";
import { useDivisions } from "@/features/division/presentation/hooks/useDivisions";

const field = "field min-w-0 w-full px-3 text-sm";

export default function DivisionFilter({ selected, update }: { selected?: number; update: (filters: { division_id?: number }) => void }) {
  const divisions = useDivisions({ status: "all", per_page: 20 });
  if (divisions.error) return <Failure error={divisions.error} retry={() => void divisions.refetch()} />;
  return <div>
    <select aria-label="Divisi" className={field} value={selected ?? ""} onChange={e => update({division_id: Number(e.target.value) || undefined})}>
      <option value="">Semua divisi</option>
      {divisions.data?.pages.flatMap(p => p.data.data).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
    </select>
    {divisions.hasNextPage && <Button variant="secondary" disabled={divisions.isFetchingNextPage} onClick={() => void divisions.fetchNextPage()}>Muat divisi lainnya</Button>}
  </div>;
}
