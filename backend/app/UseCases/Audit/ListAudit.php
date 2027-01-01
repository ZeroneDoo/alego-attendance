<?php

namespace App\UseCases\Audit;

use App\Interfaces\AuditRepositoryInterface;
use App\Models\User;
use App\Services\AuditProperties;
use Carbon\CarbonImmutable;
use Illuminate\Support\Str;

final class ListAudit
{
    private const EVENTS = [
        'auth.login' => ['Autentikasi', 'Login berhasil'],
        'auth.failed' => ['Autentikasi', 'Login ditolak'],
        'auth.logout' => ['Autentikasi', 'Keluar dari aplikasi'],
        'auth.google.linked' => ['Autentikasi', 'Akun Google ditautkan'],
        'auth.password.changed' => ['Autentikasi', 'Kata sandi diganti'],
        'auth.revoked' => ['Autentikasi', 'Sesi dicabut'],
        'auth.hybrid.prepare' => ['Autentikasi', 'Transisi hybrid disiapkan'],
        'auth.hybrid.unlink' => ['Autentikasi', 'Tautan Google dilepas'],
        'account.bootstrap' => ['Akun', 'Akun awal dibuat'],
        'account.create' => ['Akun', 'Akun dibuat'],
        'account.update' => ['Akun', 'Akun diperbarui'],
        'account.identity' => ['Akun', 'Identitas akun diperbarui'],
        'account.recover' => ['Akun', 'Pemulihan akun'],
        'employee.created' => ['Karyawan', 'Profil dibuat'],
        'employee.updated' => ['Karyawan', 'Profil diperbarui'],
        'employee.archive' => ['Karyawan', 'Profil diarsipkan'],
        'employee.restore' => ['Karyawan', 'Profil dipulihkan'],
        'division.created' => ['Divisi', 'Divisi dibuat'],
        'division.updated' => ['Divisi', 'Divisi diperbarui'],
        'division.deleted' => ['Divisi', 'Divisi dihapus'],
        'customer.created' => ['Pelanggan', 'Pelanggan dibuat'],
        'customer.updated' => ['Pelanggan', 'Pelanggan diperbarui'],
        'customer.archived' => ['Pelanggan', 'Pelanggan diarsipkan'],
        'customer.restored' => ['Pelanggan', 'Pelanggan dipulihkan'],
        'customer_category.created' => ['Pelanggan', 'Kategori pelanggan dibuat'],
        'customer_category.updated' => ['Pelanggan', 'Kategori pelanggan diperbarui'],
        'customer_category.archived' => ['Pelanggan', 'Kategori pelanggan diarsipkan'],
        'customer_category.restored' => ['Pelanggan', 'Kategori pelanggan dipulihkan'],
        'target.created' => ['Target', 'Target dibuat'],
        'target.updated' => ['Target', 'Target diperbarui'],
        'target.archived' => ['Target', 'Target diarsipkan'],
        'target.restored' => ['Target', 'Target dipulihkan'],
        'target_category.created' => ['Target', 'Kategori target dibuat'],
        'target_category.updated' => ['Target', 'Kategori target diperbarui'],
        'target_category.archived' => ['Target', 'Kategori target diarsipkan'],
        'target_category.restored' => ['Target', 'Kategori target dipulihkan'],
        'label.created' => ['Tugas', 'Label dibuat'],
        'label.updated' => ['Tugas', 'Label diperbarui'],
        'label.deleted' => ['Tugas', 'Label dihapus'],
        'activity.created' => ['Aktivitas', 'Aktivitas dibuat'],
        'activity.updated' => ['Aktivitas', 'Aktivitas diperbarui'],
        'activity.deleted' => ['Aktivitas', 'Aktivitas dihapus'],
        'leave.created' => ['Izin', 'Izin dibuat'],
        'leave.updated' => ['Izin', 'Izin diperbarui'],
        'leave.cancelled' => ['Izin', 'Izin dibatalkan'],
        'task.create' => ['Tugas', 'Tugas dibuat'],
        'task.update' => ['Tugas', 'Tugas diperbarui'],
        'task.assign' => ['Tugas', 'Penugasan diubah'],
        'task.duplicate' => ['Tugas', 'Tugas diduplikasi'],
        'task.hierarchy' => ['Tugas', 'Hierarki tugas diubah'],
        'task.move' => ['Tugas', 'Status atau posisi tugas diubah'],
        'task.delete' => ['Tugas', 'Tugas dipindahkan ke Sampah'],
        'task.restore' => ['Tugas', 'Tugas dipulihkan'],
        'attendance.corrected' => ['Absensi', 'Waktu absensi disesuaikan'],
        'attendance.check_in' => ['Absensi', 'Check-in dicatat'],
        'attendance.check_out' => ['Absensi', 'Check-out dicatat'],
        'daily_report.created' => ['Laporan', 'Laporan dikirim'],
        'daily_report.updated' => ['Laporan', 'Laporan diperbarui'],
        'daily_report_note.created' => ['Laporan', 'Catatan dibuat'],
        'daily_report_note.updated' => ['Laporan', 'Catatan diperbarui'],
        'daily_report_note.deleted' => ['Laporan', 'Catatan dihapus'],
        'work_schedule.weekly_updated' => ['Pengaturan', 'Hari kerja mingguan diperbarui'],
        'work_schedule.holiday_created' => ['Pengaturan', 'Hari libur ditambahkan'],
        'work_schedule.holiday_updated' => ['Pengaturan', 'Hari libur diperbarui'],
        'work_schedule.holiday_deleted' => ['Pengaturan', 'Hari libur dihapus'],
        'work_schedule.updated' => ['Pengaturan', 'Jadwal kerja diperbarui'],
    ];

    public static function modules(): array
    {
        return array_values(array_unique(array_column(self::EVENTS, 0)));
    }

    public static function actions(): array
    {
        return array_map(fn ($event) => $event[1], self::EVENTS);
    }

    private function changes(string $event, array $properties): array
    {
        $result = [];
        $values = $properties['changes'] ?? [];
        if ($event === 'work_schedule.weekly_updated') {
            $days = [1=>'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
            $pair = [];
            foreach (['before', 'days'] as $key) {
                $week = $properties[$key] ?? null;
                if (! is_array($week) || ! $week || count($week) > 7) {
                    return [];
                }
                $names = [];
                foreach ($week as $day) {
                    if (! is_int($day) || ! isset($days[$day])) {
                        return [];
                    }
                    $names[] = $days[$day];
                }
                $pair[] = implode(', ', $names);
            }

            return $pair[0] === $pair[1] ? [] : [['label'=>'Hari kerja', 'before'=>$pair[0], 'after'=>$pair[1]]];
        }
        $fields = match ($event) {
            'account.update', 'account.identity', 'account.recover' => ['role' => 'Peran', 'is_active' => 'Aktif'],
            'work_schedule.updated' => ['start_time' => 'Jam masuk', 'end_time' => 'Jam pulang'],
            'task.move' => ['status' => 'Status'],
            default => [],
        };
        foreach ($fields as $key => $label) {
            $pair = [];
            foreach (['old', 'new'] as $side) {
                $value = $values[$side][$key] ?? null;
                $pair[] = match ($key) {
                    'role' => $value === null ? null : str_replace('_', ' ', $value),
                    'is_active' => is_bool($value) ? ($value ? 'Ya' : 'Tidak') : null,
                    'status' => is_string($value) ? (['todo'=>'Belum dimulai', 'in_progress'=>'Berjalan', 'completed'=>'Selesai'][$value] ?? null) : null,
                    default => $value,
                };
            }
            if (! in_array(null, $pair, true) && $pair[0] !== $pair[1]) {
                $result[] = ['label' => $label, 'before' => $pair[0], 'after' => $pair[1]];
            }
        }

        return $result;
    }

    public function execute(AuditRepositoryInterface $repo, array $filters): array
    {
        $events = array_filter(self::EVENTS, fn ($item) => empty($filters['module']) || $item[0] === $filters['module']);
        $page = $repo->page($events, $filters);
        $items = [];
        foreach ($page->items() as $row) {
            if (! isset($events[$row->event])) {
                continue;
            }
            [$module,$summary] = $events[$row->event];
            $properties = json_decode($row->properties ?? '{}', true);
            $properties = AuditProperties::safe(is_array($properties) ? $properties : []);
            if ($module === 'Tugas' && ($properties['subtask'] ?? false) === true) {
                $summary = 'Subtugas · '.$summary;
            }
            if (in_array($row->event, ['task.create', 'task.update'], true)) {
                if (($properties['assignees_changed'] ?? false) === true) {
                    $summary .= ' · penugasan diubah';
                }
                if (($properties['labels_changed'] ?? false) === true) {
                    $summary .= ' · label diubah';
                }
            }
            if (in_array($row->event, ['target.created', 'target.updated'], true)) {
                foreach (['added' => 'anggota ditambahkan', 'removed' => 'anggota dilepas'] as $key => $text) {
                    if (($properties[$key] ?? 0) > 0) {
                        $summary .= ' · '.$properties[$key].' '.$text;
                    }
                }
            }
            if ($module === 'Aktivitas') {
                foreach (['uploads' => 'lampiran ditambahkan', 'removals' => 'lampiran dilepas'] as $key => $text) {
                    if (is_int($properties[$key] ?? null) && $properties[$key] > 0 && $properties[$key] <= 5) {
                        $summary .= ' · '.$properties[$key].' '.$text;
                    }
                }
            }
            $subject = str_starts_with($row->event, 'work_schedule.holiday_')
                ? ($properties['holiday_id'] ?? null) : $row->subject_id;
            $items[] = ['id' => $row->id, 'event' => $row->event, 'module' => $module, 'summary' => $summary,
                'subject_id' => is_scalar($subject) && preg_match('/^[1-9][0-9]{0,19}$/D', (string) $subject) ? (string) $subject : null,
                'changes' => $this->changes($row->event, $properties),
                'actor_id' => $row->actor_id,
                'actor' => $row->actor_name,
                'role' => in_array($row->actor_role, User::ROLES, true) ? $row->actor_role : null,
                'outcome' => in_array($row->outcome, ['success', 'failure'], true) ? $row->outcome : null,
                'request_id' => Str::isUuid($row->request_id) ? $row->request_id : null,
                'time' => CarbonImmutable::createFromTimestamp($row->occurred, 'Asia/Jakarta')->format('d/m/Y H:i:s')];
        }

        return ['items' => $items, 'modules' => self::modules(), 'actions' => self::actions(), 'total' => $page->total(), 'last_page' => $page->lastPage()];
    }
}
