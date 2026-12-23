import { useQuery } from "@tanstack/react-query";
import { listAudit } from "@/features/audit/data/audit";
import { getMonitoring, type Monitoring, type MonitoringParams } from "../data/monitoring";

export type View = "dashboard" | "traffic" | "performance" | "health" | "anomalies";

const polling = {
  staleTime: 30_000,
  refetchInterval: 30_000,
  refetchIntervalInBackground: false,
  refetchOnWindowFocus: true,
  retry: false,
};

function useReport<K extends keyof Monitoring>(id: number, section: K, params: MonitoringParams, enabled: boolean) {
  return useQuery({
    ...polling, enabled,
    queryKey: ["monitoring", "operator", id, section, params],
    queryFn: ({ signal }) => getMonitoring(section, params, signal),
  });
}

export function useMonitoring(id: number, view: View, range: MonitoringParams, filters: MonitoringParams) {
  const dashboard = view === "dashboard";
  const traffic = useReport(id, "traffic", range, dashboard || view === "traffic");
  const health = useReport(id, "health", {}, dashboard || view === "health");
  const performance = useReport(id, "performance", {
    ...range, sort: filters.sort ?? "latency", page: filters.page ?? 1,
  }, dashboard || view === "performance");
  const errors = useReport(id, "errors", range, view === "anomalies");
  const anomalies = useReport(id, "anomalies", {
    ...range, page: 1, ...(dashboard ? { status: "active" } : filters),
  }, dashboard || view === "anomalies");
  const auditFilters = { page: 1, module: "", date: "", search: "" };
  const audit = useQuery({
    ...polling, enabled: dashboard,
    queryKey: ["audit-trail", id, auditFilters],
    queryFn: ({ signal }) => listAudit(auditFilters, signal),
  });
  const active = [traffic, health, performance, errors, anomalies, audit].filter(q => q.isEnabled);
  const times = active.map(q => q.dataUpdatedAt).filter(Boolean);
  return {
    traffic, health, performance, errors, anomalies, audit,
    updated: times.length ? Math.min(...times) : 0,
    fetching: active.some(q => q.isFetching),
    stale: active.some(q => q.isPaused || q.isRefetchError),
    refresh: () => active.forEach(q => void q.refetch({ cancelRefetch: false })),
  };
}
