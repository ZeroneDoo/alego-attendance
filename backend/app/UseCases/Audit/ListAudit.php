<?php

namespace App\UseCases\Audit;

use App\Interfaces\AuditRepositoryInterface;
use Carbon\CarbonImmutable;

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
            $items[] = ['id' => $row->id, 'event' => $row->event, 'module' => $module, 'summary' => $summary,
                'actor' => $row->name, 'role' => $row->role,
                'time' => CarbonImmutable::createFromTimestamp($row->occurred, 'Asia/Jakarta')->format('d/m/Y H:i:s')];
        }

        return ['items' => $items, 'modules' => self::modules(), 'total' => $page->total(), 'last_page' => $page->lastPage()];
    }
}
