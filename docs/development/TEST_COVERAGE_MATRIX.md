# O · Cakupan definisi dan validasi tertunda

NOT_VERIFIED untuk seluruh skenario pada DOC-05A. Nomor T memetakan berkas ke modul dan ID FR/BR serta skenario TC terkait. Satu berkas dapat menguji sebagian aturan atau bahkan perilaku lama yang bertentangan. Kolom tes terdekat di [matriks](IMPLEMENTATION_MATRIX.md) hanya konteks bila tidak ada T langsung. Tidak ada persentase cakupan.

## Inventaris

| Ref | Berkas | Definisi literal | Contoh yang diperiksa |
|---|---|---:|---|
| T1 | [AccountTest.php](../../backend/tests/Feature/AccountTest.php) | 9 | `test_minimal_admin_and_audit_access`, `test_integrated_accounts_and_revocation` |
| T2 | [AttendanceGeocoderTest.php](../../backend/tests/Feature/AttendanceGeocoderTest.php) | 4 | `test_structured_result_cache_and_original_precision_for_both_events`, `test_partial_display_name_and_malformed_responses` |
| T3 | [AttendanceTest.php](../../backend/tests/Feature/AttendanceTest.php) | 25 | `test_address_is_cached_saved_for_both_actions_and_not_requested_on_reads`, `test_provider_failure_and_throttling_preserve_coordinates` |
| T4 | [CrmAnalyticsTest.php](../../backend/tests/Feature/CrmAnalyticsTest.php) | 5 | `test_scope_and_roles`, `test_periods_deadlines_and_history` |
| T5 | [CustomerTest.php](../../backend/tests/Feature/CustomerTest.php) | 5 | `test_role_ownership_and_history`, `test_categories` |
| T6 | [DailyReportTest.php](../../backend/tests/Feature/DailyReportTest.php) | 11 | `test_integrated_population_across_pages`, `test_archive_and_role_transition_keep_evidence_and_reports` |
| T7 | [ExampleTest.php](../../backend/tests/Feature/ExampleTest.php) | 1 | `test_the_application_returns_a_successful_response` |
| T8 | [GoogleTest.php](../../backend/tests/Feature/GoogleTest.php) | 16 | `test_claims_signature_and_exchange_auth`, `test_binding_replay_devices_logout_and_expiry` |
| T9 | [MonitoringTest.php](../../backend/tests/Feature/MonitoringTest.php) | 7 | `test_authorization_privacy_and_failure_isolation`, `test_visits_sessions_and_midnight` |
| T10 | [TargetManagementTest.php](../../backend/tests/Feature/TargetManagementTest.php) | 4 | `test_legacy_migration`, `test_owner_membership_and_history` |
| T11 | [TaskWorkflowTest.php](../../backend/tests/Feature/TaskWorkflowTest.php) | 16 | `test_label_definition_scope_permissions_and_integrity`, `test_roles_membership_and_labels` |
| T12 | [WorkScheduleTest.php](../../backend/tests/Feature/WorkScheduleTest.php) | 9 | `test_active_roles_read_defaults_and_only_super_admin_can_write`, `test_guests_and_inactive_accounts_are_denied` |
| T13 | [ExampleTest.php](../../backend/tests/Unit/ExampleTest.php) | 1 | `test_that_true_is_true` |
| T14 | [activity-timeline.test.mjs](../../frontend_v2/tests/activity-timeline.test.mjs) | 8 | `unresolved accounts cannot start a timeline or produce private keys`, `empty timelines and tasks without members or assignees` |
| T15 | [attendance-cache.test.mjs](../../frontend_v2/tests/attendance-cache.test.mjs) | 2 | `attendance keys distinguish pages, months, owners and access scopes`, `successful action invalidation only targets the current user` |
| T16 | [attendance-correction.test.mjs](../../frontend_v2/tests/attendance-correction.test.mjs) | 1 | `WIB preview preserves seconds and rejects non-positive durations` |
| T17 | [attendance-monitoring.test.mjs](../../frontend_v2/tests/attendance-monitoring.test.mjs) | 5 | `weekly navigation uses Monday and preserves dates across calendar boundaries`, `daily totals exclude overlapping categories and ignore page size` |
| T18 | [nested-dialog.mjs](../../frontend_v2/tests/browser/nested-dialog.mjs) | Skrip | Nested Escape dan pemulihan fokus melalui Chrome debugging, bukan uji Safari |
| T19 | [daily-report.test.mjs](../../frontend_v2/tests/daily-report.test.mjs) | 9 | `optional reporting still requires check-in and an open deadline`, `only active employees get personal queries and navigation` |
| T20 | [dashboard-attendance.test.mjs](../../frontend_v2/tests/dashboard-attendance.test.mjs) | 7 | `WIB rollover reconciles on resume once even with a delayed timer and restores listeners`, `dashboard status segments partition the active population exactly once` |
| T21 | [employee-attendance.test.mjs](../../frontend_v2/tests/employee-attendance.test.mjs) | 6 | `only an explicit empty server record enables check-in`, `Monday-based calendar handles leap years and year boundaries` |
| T22 | [employee-avatar.test.mjs](../../frontend_v2/tests/employee-avatar.test.mjs) | 2 | `employee avatar uses only the local storage route and falls back to initials`, `CRM initials and failed image fallback are stable across views` |
| T23 | [profile-runtime.test.mjs](../../frontend_v2/tests/profile-runtime.test.mjs) | 1 | `authenticated BFF routes preserve status, multipart data and private images` |
| T24 | [target-navigation.test.mjs](../../frontend_v2/tests/target-navigation.test.mjs) | 1 | `CRM Target pages require an operational role and a positive detail ID` |
| T25 | [task-board.test.mjs](../../frontend_v2/tests/task-board.test.mjs) | 5 | `Board preserves server order within status, shares List sorting and hides children`, `List preference is scoped to account and Target with safe Board fallback` |
| T26 | [task-drag.test.mjs](../../frontend_v2/tests/task-drag.test.mjs) | 8 | `relative first, last, middle, empty and unchanged Board placements share List order`, `filtered move sends status only and suppresses reorder` |
| T27 | [task-movements.test.mjs](../../frontend_v2/tests/task-movements.test.mjs) | 7 | `Board and List expose successive drops immediately, serialize only writes and skip no-ops`, `422 removes only the failed intent, rebasing a newer drop of the same task` |
| T28 | [task-workspace.test.mjs](../../frontend_v2/tests/task-workspace.test.mjs) | 9 | `employees use Employee IDs for assignments and User IDs for ownership`, `hierarchy preserves sibling order regardless of page boundaries` |
| T29 | [ui-s1.test.mjs](../../frontend_v2/tests/ui-s1.test.mjs) | 4 | `daily reports render UTC, explicit WIB and local SQL exactly once`, `date-only report values remain unchanged and invalid dates are safe` |
| T30 | [ui-s2.test.mjs](../../frontend_v2/tests/ui-s2.test.mjs) | 5 | `submit tertaut tetap bernama saat sibuk dan aksi biasa tidak mengirim`, `Field mengaitkan label, bantuan, validasi dan nilai input` |
| T31 | [ui-s3.test.mjs](../../frontend_v2/tests/ui-s3.test.mjs) | 5 | `Radix menutup drawer sebelum merekam fokus dan melewati pemicu yang tidak tersedia`, `FormDialog mengikat submit, mencegah pengiriman ganda dan menahan penutupan` |
| T32 | [ui-s4-table.test.mjs](../../frontend_v2/tests/ui-s4-table.test.mjs) | 7 | `indeks, perubahan ukuran, dan ID stabil`, `server tidak memotong atau mengurutkan ulang data satu halaman` |
| T33 | [work-schedule.test.mjs](../../frontend_v2/tests/work-schedule.test.mjs) | 2 | `Settings remains exclusive to Super Admin`, `schedule requires two ordered same-day HH:mm values` |

Jumlah merupakan nama metode test_ dan panggilan test dengan judul literal di berkas di atas. Tidak menghitung dataset, ekspansi loop, skip driver atau hasil eksekusi. ExampleTest bersifat contoh. Skrip browser berdiri terpisah.

## Peta regresi

| Modul | ID spesifikasi yang harus dijaga atau diuji | Berkas terkait | Tambahan validasi masa depan |
|---|---|---|---|
| [01](../modules/01-authentication/README.md) | AUTH-FR-001, AUTH-BR-001, AUTH-TC-001 | T1, T3, T8, T23 | Pemulihan E dan O, sandi opsional, SA tunggal dan sesi kedaluwarsa lintas perangkat |
| [02](../modules/02-roles-permissions/README.md) | RBAC-FR-001, RBAC-BR-001, RBAC-TC-001 | T1, T3, T8 | A mengelola O, SA ditolak mutasi operasional dan restore bermodal ID lama |
| [03](../modules/03-employee/README.md) | EMP-FR-001, EMP-BR-001, EMP-TC-001 | T1, T3, T6, T22, T30, T32 | Arsip tanpa alih paksa, peringatan tugas, kode stabil, akses foto pribadi dan kegagalan cleanup |
| [04](../modules/04-division/README.md) | DIV-FR-001, DIV-BR-001, DIV-TC-001 | T3, T30, T32 | Transfer serentak, nama beda kapitalisasi, restore dan agregat historis |
| [05](../modules/05-company-settings/README.md) | CFG-FR-001, CFG-BR-001, CFG-TC-001 | T12, T33 | Hak tulis A, identitas perusahaan, versi efektif dan periode masa lalu |
| [06](../modules/06-work-calendar/README.md) | CAL-FR-001, CAL-BR-001, CAL-TC-001 | T3, T6, T12 | Hari khusus, rentang dan revisi beralasan. Tidak ada panggilan provider |
| [07](../modules/07-attendance/README.md) | ATT-FR-001, ATT-BR-001, ATT-TC-001 | T2, T3, T15, T17, T20, T21, T31 | Checkout pukul 00.01, 04.00 dan sesudahnya, sesi ganda, foto privat, fallback dan rotasi ponsel |
| [08](../modules/08-attendance-correction/README.md) | COR-FR-001, COR-BR-001, COR-TC-001 | T3, T16, T18, T31 | Tolak SA dan alasan kosong, pembatalan, versi stale dan badge biasa tersembunyi |
| [09](../modules/09-leave-approval/README.md) | LEV-FR-001, LEV-BR-001, LEV-TC-001 | T3, T6 | Ajukan H-3 versus H-4, dua keputusan, tabrakan check-in dan unduhan lintas akun |
| [10](../modules/10-daily-report/README.md) | RPT-FR-001, RPT-BR-001, RPT-TC-001 | T6, T18, T19, T29, T31 | Libur sesudah masuk, kirim lewat tenggat, kunci edit setelah pulang, draf lintas akun, buka ulang |
| [11](../modules/11-performance-report/README.md) | PERF-FR-001 | Belum dipetakan langsung | ON_HOLD. Pastikan tidak ada peringkat |
| [12](../modules/12-customer-category/README.md) | CAT-FR-001, CAT-BR-001, CAT-TC-001 | T5 | Perpindahan massal dan pelanggan dibuat saat arsip |
| [13](../modules/13-customer/README.md) | CUS-FR-001, CUS-FR-002, CUS-BR-001, CUS-BR-002, CUS-BR-003, CUS-TC-001, CUS-TC-002, CUS-TC-003, CUS-BR-004, CUS-BR-005 | T5, T10 | Transfer pemilik, reaktivasi, PIC tunggal utama, duplikasi dan histori PLG |
| [14](../modules/14-target/README.md) | TGT-FR-001, TGT-FR-002, TGT-BR-001, TGT-BR-002, TGT-BR-003, TGT-TC-001, TGT-TC-002, TGT-TC-003, TGT-BR-004, TGT-BR-005, TGT-BR-006, TGT-BR-007, TGT-TC-004, TGT-TC-005 | T10, T11, T24 | Target tanpa akar, rasio 4/5, capaian 125%, cabut anggota dan arsip |
| [15](../modules/15-task-subtask/README.md) | TSK-FR-001, TSK-FR-002, TSK-BR-001, TSK-BR-002, TSK-BR-003, TSK-TC-001, TSK-TC-002, TSK-TC-003, TSK-BR-004, TSK-TC-004 | T11, T25, T26, T27, T28, T31 | Penghapusan bukti terakhir bersamaan, drag berulang, rollback revisi, anak terbuka dan hak penerima |
| [16](../modules/16-activity/README.md) | ACT-FR-001, ACT-FR-002, ACT-BR-001, ACT-BR-002, ACT-TC-001, ACT-TC-002, ACT-TC-003, ACT-BR-003 | T11, T14, T18, T29, T30, T31 | Edit karya E oleh A ditolak, unggah gagal, akses privat dan timestamp masa depan |
| [17](../modules/17-follow-up/README.md) | FLW-FR-001, FLW-FR-002, FLW-BR-001, FLW-BR-002, FLW-TC-001, FLW-TC-002, FLW-BR-003, FLW-TC-003 | T4 | Jadwal ditangguhkan, hasil atomik, perubahan penanggung jawab, deduplikasi |
| [18](../modules/18-crm-analytics/README.md) | ANA-FR-001, ANA-FR-002, ANA-BR-001, ANA-BR-002, ANA-TC-001, ANA-TC-002, ANA-BR-003 | T4 | Agregat per peran, minggu kalender, satu tugas dua penerima dan penyebut nol |
| [19](../modules/19-dashboard/README.md) | DSH-FR-001, DSH-FR-002, DSH-FR-003, DSH-BR-001, DSH-BR-002, DSH-TC-001, DSH-TC-002 | T4, T20 | Empat dasbor, shortcut, drawer, filter historis tanpa menggeser perhatian |
| [20](../modules/20-notifications/README.md) | NTF-FR-001, NTF-FR-002, NTF-BR-001, NTF-BR-002, NTF-TC-001, NTF-TC-002, NTF-TC-003 | Belum dipetakan langsung | Tidak ada tes inbox langsung. Uji lintas akun, H+1, 99+, reconnect, Push opsional dan expiry |
| [21](../modules/21-audit-trail/README.md) | AUD-BR-001, AUD-FR-001, AUD-BR-002, AUD-FR-002, AUD-FR-003, AUD-TC-001, AUD-TC-002, AUD-BR-003 | T1, T9 | Snapshot sebelum ganti peran, sanitasi, retensi dan ekspor tanpa formula |
| [22](../modules/22-recap-export/README.md) | RCP-FR-001, RCP-BR-001, RCP-FR-002, RCP-FR-003, RCP-BR-002, RCP-TC-001, RCP-TC-002, RCP-TC-003, RCP-BR-003, RCP-BR-004, RCP-TC-004 | Belum dipetakan langsung | Tidak ada tes generator langsung. Seluruh halaman, legenda, izin unduh ulang, worker gagal |
| [23](../modules/23-profile-preferences/README.md) | PRF-BR-001, PRF-FR-001, PRF-BR-002, PRF-FR-002, PRF-FR-003, PRF-FR-004, PRF-TC-001, PRF-TC-002, PRF-TC-003, PRF-BR-003, PRF-TC-004 | T1, T8, T22, T23 | Penggantian sandi, revoke perangkat offline, crop dan login Google tidak mengganti foto |
| [24](../modules/24-application-usage/README.md) | USG-FR-001, USG-FR-002, USG-BR-001, USG-FR-003, USG-BR-002, USG-TC-001, USG-TC-002 | T9 | Koneksi ganda, batas 5/15 menit, agregasi gagal dan alasan force logout |
| [25](../modules/25-error-logs-system-health/README.md) | OPS-FR-001, OPS-BR-001, OPS-FR-002, OPS-BR-002, OPS-TC-001, OPS-FR-003, OPS-FR-004, OPS-FR-005, OPS-FR-006, OPS-TC-002, OPS-TC-003 | T9 | Galat berulang, sanitized trace, Unknown, retry idempoten dan akses darurat |
| [26](../modules/26-backup-recovery/README.md) | BKP-FR-001, BKP-BR-001, BKP-FR-002, BKP-BR-002, BKP-FR-003, BKP-FR-004, BKP-TC-001, BKP-TC-002 | Belum dipetakan langsung | Belum ada latihan restore terbukti. Uji Partial, kunci, isolasi notifikasi dan rollback |
| [27](../modules/27-storage-management/README.md) | STO-FR-001, STO-FR-002, STO-BR-001, STO-FR-003, STO-BR-002, STO-FR-004, STO-TC-001, STO-TC-002, STO-TC-003, STO-TC-004 | T2, T3 | Cakupan eksternal rusak, batch terputus, orphan, bukti dilindungi dan izin tujuh hari |
| Agenda | [Planning & Events](../product/ROADMAP.md) | Tidak ditemukan | A menulis, SA memantau, E dan O ditolak, kalender kerja tidak berubah |

## Sinyal spesifik dan riwayat

- AccountTest mengandung test_integrated_accounts_and_revocation dan test_concurrent_super_admins. GoogleTest memuat pergantian mode, recovery, binding bersamaan dan rollback. MonitoringTest memeriksa otorisasi, kegagalan, pergantian hari dan counter MySQL. Uji tambahan wajib membedakan sesi kini dari perangkat lain.
- AttendanceTest memiliki test_leave_race_mysql, test_correction_race_mysql, test_legacy_photo_remains_readable_only_through_authorized_lookup dan test_failed_audit_rolls_back_record_and_removes_only_new_file. AttendanceGeocoderTest mencakup cache, presisi, timeout dan watermark. DailyReportTest mencakup histori, hak penulis serta rollback. test_optional_calendar_report_still_requires_check_in_and_deadline dan daily-report.test.mjs menggambarkan kebijakan lama. WorkScheduleTest serta work-schedule.test.mjs masih mengasumsikan hanya SA dapat mengubah pengaturan. Tinjau ekspektasi bersama perubahan aturan, jangan hapus proteksi negatif.
- TaskWorkflowTest mencakup test_progress_and_evidence, test_rebalance_and_loss_of_child_evidence, test_mysql_concurrent_ordering, test_task_metadata_visibility_and_counts serta test_activity_private_files_and_rollback. task-movements.test.mjs memeriksa 422, pemindahan berikut, ganti akun dan isolasi target. Pertahankan tes grup kosong, urutan dan pembatalan bukti. Uji juga pergantian peran ketika write masih tertunda.
- [Checkpoint historis](../PROGRESS.md) 5.5A.1 H mencatat 20 tes Task, Activity, navigasi dan avatar. 5.5B.2 I mencatat 28 frontend serta 5 kasus SQLite. 5.5C G mencatat 31 frontend. 5.5D.1 H mencatat 38 frontend termasuk tujuh antrean. 5.5D.2 G mencatat 40 frontend dan 4 tes SQLite dengan 120 asersi. 5.6A I mencatat 5 tes SQLite dan 123 asersi. DOC-01 M mencatat 21 tes UI Node. Lingkup tumpang tindih dan tidak dijumlahkan. Hasil historis bukan bukti MySQL produksi atau browser.
- [QA perangkat](QA_CHECKLIST.md) dan [Safari](UI_MIGRATION_AUDIT.md) memerlukan iPhone dan Android nyata untuk kamera, GPS, kompresi, keyboard, sentuhan dan pengunggahan. Uji macOS Safari dan iOS langsung serta browser zona non-WIB. Belum ada hasil baru.
