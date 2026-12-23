import { bffRequest } from "@/lib/api/bff-client";

type Range = { from: string; to: string; interval: "hour" | "day" };
type Counters = {
  requests: number; success: number; client_errors: number; server_errors: number;
  error_percent: number | null; average_ms: number | null; p95_ms: number | null; p95_overflow: boolean;
};
type Page<T> = { total: number; last_page: number; items: T[] };
type PerformanceReport = Range & Page<Counters & { route: string; method: string }> & {
  trend: (Counters & { period: number })[]; summary: Counters;
};
type Visits = { page_views: number; visitors: number };
type Status = "healthy" | "degraded" | "unavailable" | "unknown";

export type Monitoring = {
  overview: Range & { summary: Counters; active_alerts: number };
  performance: PerformanceReport;
  errors: PerformanceReport;
  traffic: Range & {
    summary: Visits; today: Visits; week: Visits; month: Visits;
    trend: (Visits & { period: number })[]; roles: (Visits & { role: string })[];
    active_users: number; sessions: number;
  };
  health: Record<"laravel" | "database" | "scheduler" | "cache" | "private_storage", Status>
    & { heartbeat_age_seconds: number | null };
  anomalies: Range & Page<{
    id: number; severity: string; category: string; summary: string; opened_at: number;
    last_seen: number; resolved_at: number | null; occurrences: number;
  }>;
};

export type MonitoringParams = Partial<Range> & {
  page?: number; sort?: "requests" | "latency";
  status?: "active" | "resolved"; severity?: "warning" | "critical"; category?: string;
};

export async function getMonitoring<K extends keyof Monitoring>(
  section: K, params: MonitoringParams = {}, signal?: AbortSignal,
): Promise<Monitoring[K]> {
  const result = await bffRequest<{ data: Monitoring[K] }>("monitoring/" + section, { params, signal });
  return result.data;
}
