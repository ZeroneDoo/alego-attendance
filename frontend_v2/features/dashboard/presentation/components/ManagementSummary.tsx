import { ManagementReportOverview } from "@/features/daily-report/presentation/components/ReportOverview";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import Link from "next/link";
import { useEmployees } from "@/features/employee/presentation/hooks/useEmployees";
import { useDivisions } from "@/features/division/presentation/hooks/useDivisions";
import StatCard from "./StatCard";
import AttendanceOverview from "./AttendanceOverview";

export default function ManagementSummary({ description }: { description: string }) {
  const employees = useEmployees({ role: "employee", per_page: 1 });
  const divisions = useDivisions({ per_page: 1 });
  const summaries = [
    { title: "Total karyawan (semua status)", href: "/employees", query: employees, icon: "users", highlight: true },
    { title: "Divisi", href: "/divisions", query: divisions, icon: "division", highlight: false },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#151a17]">Dashboard</h1>
        <p className="mt-1 text-sm text-[#66716b]">{description}</p>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {summaries.map(({ title, href, query, icon, highlight }) => {
          const total = query.data?.pages[0]?.data?.total;
          if (query.isLoading) return <LoadingRegion key={href} label={"Memuat " + title}
            className={"space-y-6 rounded-2xl p-5 shadow-sm " + (highlight
              ? "bg-gradient-to-br from-[#064b35] via-[#087a50] to-[#16885e] text-white"
              : "border border-border bg-white")}>
            <Skeleton className="h-5 w-3/5" /><Skeleton className="h-10 w-16" /><Skeleton className="h-5 w-2/5" />
          </LoadingRegion>;
          if (query.isError || typeof total !== "number") {
            return (
              <div key={href} className="min-h-40 rounded-2xl border border-border bg-white p-5 text-sm shadow-sm">
                <h2 className="font-semibold">{title}</h2>
                <p role="status" className="mt-3">
                  {query.isError ? "Data gagal dimuat." : "Data belum tersedia."}
                </p>
                  <button disabled={query.isFetching} onClick={() => void query.refetch()}
                    className="mt-3 cursor-pointer font-semibold text-primary hover:underline disabled:opacity-50">
                    {query.isFetching ? "Memuat..." : "Coba lagi"}
                  </button>
              </div>
            );
          }
          return (
            <Link key={href} href={href} className="rounded-2xl hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary">
              <StatCard data={{ id: href, title, value: total, icon, highlight,
                subtitle: total === 0 ? "Belum ada data" : highlight ? "Lihat daftar karyawan" : "Lihat daftar divisi" }} />
            </Link>
          );
        })}
      </div>
      <AttendanceOverview />
      <ManagementReportOverview />
    </div>
  );
}
