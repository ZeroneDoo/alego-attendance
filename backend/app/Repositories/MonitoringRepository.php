<?php

namespace App\Repositories;

use App\Interfaces\MonitoringRepositoryInterface;
use App\Models\User;
use App\Services\IdentityMode;
use App\Services\Monitoring\Metrics;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class MonitoringRepository implements MonitoringRepositoryInterface
{
    private function sessions(): int
    {
        $now = now();
        $query = DB::table('personal_access_tokens as t')->join('users as u', 'u.id', '=', 't.tokenable_id')
            ->where('t.tokenable_type', (new User)->getMorphClass())->where('u.is_active', true)
            ->whereNotNull('t.session_hash')->whereNotNull('t.encrypted_token')
            ->where('t.expires_at', '>', $now)->where('t.created_at', '>', $now->copy()->subDay());
        if (IdentityMode::hybrid()) {
            $query->where(function ($q) {
                $q->where(fn ($s) => $s->where('u.role', 'super_admin')->where('t.name', 'hybrid:credentials')
                    ->where(fn ($p) => $p->where('u.must_change_password', false)->orWhere('u.password_expires_at', '>', now())))
                    ->orWhere(fn ($g) => $g->whereIn('u.role', ['operator', 'admin', 'employee'])->where('t.name', 'hybrid:google')
                        ->where('u.must_change_password', false)
                        ->whereNotExists(fn ($e) => $e->selectRaw('1')->from('employees')->whereColumn('user_id', 'u.id')->where('u.role', 'admin')->whereNotNull('archived_at')));
            });
        } else {
            $query->whereIn('t.name', IdentityMode::mode() === 'dual' ? ['google', 'credentials'] : [IdentityMode::mode()]);
        }

        return $query->count();
    }

    public function report(string $section, array $filters): array
    {
        $now = CarbonImmutable::now('Asia/Jakarta');
        $today = $now->startOfDay();
        $to = isset($filters['to']) ? CarbonImmutable::parse($filters['to'], 'Asia/Jakarta') : $today;
        $from = isset($filters['from']) ? CarbonImmutable::parse($filters['from'], 'Asia/Jakarta') : $to;
        if ($from > $to || $to > $today || $from < $today->subDays(29)) {
            throw ValidationException::withMessages(['from' => 'Pilih rentang dalam 30 tanggal terakhir (WIB).']);
        }
        $range = [$from->timestamp, $to->addDay()->timestamp - 1];
        $interval = $filters['interval'] ?? 'hour';
        $width = $interval === 'day' ? 86400 : 3600;
        $period = "bucket - ((bucket + 25200) % $width)";
        $meta = ['from' => $from->toDateString(), 'to' => $to->toDateString(), 'interval' => $interval];
        $page = $filters['page'] ?? 1;
        if ($section === 'anomalies') {
            $alerts = DB::table('monitor_alerts')->where('opened_at', '<=', $range[1])
                ->where(fn ($q) => $q->whereNull('resolved_at')->orWhere('resolved_at', '>=', $range[0]))
                ->when($filters['severity'] ?? null, fn ($q, $value) => $q->where('severity', $value))
                ->when($filters['category'] ?? null, fn ($q, $value) => $q->where('category', $value))
                ->when($filters['status'] ?? null, fn ($q, $value) => $value === 'active' ? $q->whereNull('resolved_at') : $q->whereNotNull('resolved_at'))
                ->orderByDesc('last_seen')->orderByDesc('id')->paginate(20, ['id', 'severity', 'category', 'summary', 'opened_at', 'last_seen', 'resolved_at', 'occurrences'], 'page', $page);

            return $meta + ['items' => $alerts->items(), 'total' => $alerts->total(), 'last_page' => $alerts->lastPage()];
        }
        if ($section === 'traffic') {
            $visits = DB::table('monitor_visits');
            $totals = 'CAST(COALESCE(SUM(views),0) AS SIGNED) AS page_views,COUNT(DISTINCT visitor) AS visitors';
            $selected = (clone $visits)->whereBetween('bucket', $range);
            $result = $meta + ['summary' => (clone $selected)->selectRaw($totals)->first(),
                'active_users' => (clone $visits)->where('last_seen', '>', $now->timestamp - 300)->distinct()->count('visitor'),
                'sessions' => $this->sessions(),
                'roles' => (clone $selected)->selectRaw("role,$totals")->groupBy('role')->get(),
                'trend' => (clone $selected)->selectRaw("$period AS period,$totals")->groupBy('period')->orderBy('period')->get()];
            $current = $to->equalTo($today) ? [$from->timestamp => $result['summary']] : [];
            foreach (['today' => $today, 'week' => $today->startOfWeek(1), 'month' => $today->startOfMonth()->max($now->subDays(30))] as $key => $start) {
                $current[$start->timestamp] ??= (clone $visits)
                    ->whereBetween('bucket', [$start->timestamp, $today->addDay()->timestamp - 1])
                    ->selectRaw($totals)->first();
                $result[$key] = $current[$start->timestamp];
            }

            return $result;
        }
        $requests = DB::table('monitor_requests')->whereBetween('bucket', $range);
        $totals = Metrics::totals();
        $result = $meta + ['summary' => Metrics::summary((clone $requests)->selectRaw($totals)->first())];
        if ($section === 'overview') {
            return $result + ['active_alerts' => DB::table('monitor_alerts')->whereNull('resolved_at')->count()];
        }
        $result['trend'] = (clone $requests)->selectRaw("$period AS period,$totals")->groupBy('period')->orderBy('period')
            ->get()->map(fn ($row) => ['period' => (int) $row->period] + Metrics::summary($row));
        $routes = $requests->selectRaw("route, method,$totals")->groupBy('route', 'method');
        if ($section === 'errors') {
            $routes->havingRaw('SUM(client_errors + server_errors)>0')->orderByRaw('SUM(client_errors + server_errors) DESC');
        }
        if ($section === 'performance' && ($filters['sort'] ?? '') === 'latency') {
            $routes->orderByRaw('1.0 * SUM(elapsed_ms) / NULLIF(SUM(hits), 0) DESC');
        }
        $rows = $routes->orderByDesc('hits')->orderBy('route')->orderBy('method')->paginate(20, ['*'], 'page', $page);

        return $result + ['items' => array_map(fn ($row) => ['route' => $row->route, 'method' => $row->method] + Metrics::summary($row), $rows->items()),
            'total' => $rows->total(), 'last_page' => $rows->lastPage()];
    }
}
