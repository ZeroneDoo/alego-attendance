<?php

namespace App\Repositories;

use App\Interfaces\AuditRepositoryInterface;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

final class AuditRepository implements AuditRepositoryInterface
{
    public function page(array $events, array $filters): LengthAwarePaginator
    {
        $mysql = DB::getDriverName() === 'mysql';
        // TIMESTAMP follows the MySQL session timezone. SQLite defaults to UTC.
        $epoch = $mysql ? 'UNIX_TIMESTAMP(l.created_at)' : "CAST(strftime('%s', l.created_at) AS INTEGER)";
        $query = DB::table('activity_logs as l')
            ->select('l.id', 'l.event', 'l.subject_id', 'l.properties', 'l.actor_id', 'l.actor_name',
                'l.actor_role', 'l.outcome', 'l.request_id')
            ->selectRaw("$epoch AS occurred")
            ->whereIn('l.event', array_keys($events));
        if (! empty($filters['action'])) {
            $query->where('l.event', $filters['action']);
        }
        if (! empty($filters['date'])) {
            $day = CarbonImmutable::parse($filters['date'], 'Asia/Jakarta');
            $query->whereRaw("$epoch >= ? AND $epoch < ?", [$day->timestamp, $day->addDay()->timestamp]);
        }
        $search = trim($filters['search'] ?? '');
        if ($search !== '') {
            $matching = array_keys(array_filter($events, fn ($v, $k) => mb_stripos($k.' '.implode(' ', $v), $search) !== false, ARRAY_FILTER_USE_BOTH));
            $query->where(fn ($q) => $q->where('l.actor_name', 'like', "%$search%")->orWhereIn('l.event', $matching));
        }

        return $query->orderByDesc('l.created_at')->orderByDesc('l.id')->paginate(15, ['*'], 'page', $filters['page'] ?? 1);
    }
}
