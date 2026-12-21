# Alego — DATABASE

## 4.7C.1 · Agregat teknis

Migrasi 2026_12_21_000001_create_monitoring_tables.php belum dijalankan pada development. Tidak ada perubahan tabel bisnis.

- monitor_requests memakai kunci primer menit Unix, pola route dan metode. Satu upsert menambah penghitung status, jumlah milidetik dan satu bucket histogram.
- monitor_visits memakai kunci jam Unix, HMAC pengguna dan peran. Indeks last_seen mendukung periode aktif lima menit.
- monitor_failures memakai kunci menit Unix dan HMAC sumber. Domain HMAC berbeda untuk pengunjung dan sumber, memakai APP_KEY. Rotasi kunci memutus kesinambungan hitungan unik.
- monitor_state menyimpan satu baris waktu inisialisasi dan heartbeat terakhir. Lock transaksi menyerialkan evaluasi insiden antarproses.
- monitor_alerts menyimpan kategori, tingkat, ringkasan tetap, waktu buka, terakhir terdeteksi, waktu pulih dan jumlah pengamatan. Indeks kategori dan last_seen mendukung deduplikasi.

Pembersihan setiap lima menit pada tabel agregat dan insiden saja, maksimal 10 batch × 500 baris per tabel per eksekusi. Batas 30 hari dari awal bucket atau last_seen insiden. Bucket parsial paling tua bisa hilang hingga satu jam lebih awal. Keterlambatan scheduler atau antrean pembersihan dapat menunda penghapusan. Tidak menyentuh activity_logs, bukti, token atau riwayat bisnis.

## 4.7B.2.3 · Pengelolaan karyawan terpadu

Tidak ada migrasi baru. User dan Employee dibuat dalam satu transaksi dengan kunci account_locks, sandi NULL, email unik setelah normalisasi dan kode otomatis. Konflik dengan akun tanpa profil memerlukan pemeriksaan manual, tanpa penggabungan otomatis. Arsip dan deaktivasi tetap terpisah. Profil historis dan relasinya dipertahankan.

Pada instalasi kosong setelah migrasi, berikan ALEGO_BOOTSTRAP_EMAIL, ALEGO_BOOTSTRAP_PASSWORD dan ALEGO_BOOTSTRAP_OPERATOR_EMAIL lewat lingkungan proses server privat saat menjalankan php artisan db:seed. Gunakan email berbeda dan sandi permanen unik minimal 8 karakter, maksimal 72 byte. Jangan simpan di cache konfigurasi atau log. Lepaskan variabel setelah bootstrap. Hanya dua akun dibuat dalam transaksi dengan kunci dan audit. Demo memerlukan ALEGO_BOOTSTRAP_DEMO=true di local/testing. Jika pengguna sudah ada, seeder tidak mengubah atau menambah akun. Tanpa email bootstrap seeder berhenti, konfigurasi yang bertentangan ditolak. Jangan gunakan seeder untuk pemulihan.

> Catatan versi terdahulu yang bertentangan dengan kebijakan di atas sudah tidak berlaku.

## Hybrid 4722

Migrasi maju 2026_12_20_000001_hybrid_credentials.php setelah 4.7B menambah users.must_change_password dan hybrid_managed (boolean default false), password_expires_at dan password_changed_at (timestamp nullable). Tidak ada backfill atau modifikasi hash, ID, profil, status, relasi, atau tautan lama. Belum diterapkan di development maupun produksi. Sanctum menggunakan name untuk hybrid:credentials atau hybrid:google, session_hash dan expires_at lama tetap digunakan. account_locks baris 1 mengurutkan perubahan otoritas, recovery, penggantian kata sandi dan persiapan transisi.

DatabaseSeeder lama memakai create tanpa audit dan memuat kata sandi literal. Pengulangan dapat gagal karena keunikan atau menyisakan pembuatan sebagian, tanpa jalur update otomatis. Kini seeder bertransaksi, terkunci dan berhenti bila sudah ada pengguna atau divisi. Hanya pada instalasi kosong, sediakan ALEGO_BOOTSTRAP_EMAIL dan ALEGO_BOOTSTRAP_PASSWORD secara privat di proses server, lalu lepaskan. Tanpa fallback. ALEGO_BOOTSTRAP_DEMO default false, hanya lokal/test dapat memilih contoh divisi, profil dan akun non-Super Admin tanpa password. Factory menghasilkan hash acak. Jangan gunakan seeding untuk pemulihan. Lihat [cutover](ARCHITECTURE.md#hybrid-4722).

## Phase 4.7B · Implementasi sebelum cutover

Setelah migrasi 4.7A, migrasi maju **2026_12_19_000001_google_authentication.php** memeriksa benturan LOWER(TRIM(email)) sebelum DDL. Jika ditemukan, hentikan proses dan tinjau kepemilikan manual. Tidak ada penautan, perubahan email atau pengisian data historis otomatis.

| Objek | Perubahan |
|---|---|
| users | password menjadi nullable dengan hash lama tetap ada. google_subject unik nullable, ASCII dengan collation ascii_bin pada MySQL. google_linked_at dan last_login_at nullable. email_verified_at dipakai ulang. |
| personal_access_tokens | session_hash unik nullable untuk pencarian referensi acak dan encrypted_token nullable untuk salinan bearer terenkripsi dengan APP_KEY. Token hash Sanctum dan expires_at tetap digunakan. Pencabutan menghapus baris serta material sesi. |
| account_locks | revision bertambah pada mutasi akun yang mengubah keadaan. |
| google_login_attempts | nonce_hash PK, revision, issued_at, consumed_at. Valid 10 menit dan sekali pakai. Bersihkan percobaan lebih dari satu hari serta token kedaluwarsa lewat scheduler per jam. |

Sebelum migrasi yang disetujui, cadangkan data beserta akses pemulihan APP_KEY, uji restore terisolasi, tinjau DDL nullable, dukungan collation, benturan email dan ruang kunci tabel. Bandingkan jumlah akun, role, profil, relasi, jumlah hash non-null dan keunikan sub sesudah migrasi tanpa mencetak rahasia. Jangan menganggap DDL MySQL atomik jika terputus. Jangan melakukan down yang membuang identitas. Rollback aplikasi mempertahankan skema dan mengikuti [gerbang fase B](EXTENSION_PLAN.md). Belum ada migrasi di database pengembangan atau produksi.

Bagian ini menggantikan uraian autentikasi lama yang bertentangan.

---

## Phase 4.7A · Implementasi akun dan profil

Migrasi aditif **2026_12_18_000001_account_lifecycle.php** menambah employees.archived_at nullable berindeks dan archived_by nullable FK users dengan restrictOnDelete. account_locks berisi satu baris id=1 untuk serialisasi mutasi termasuk pemulihan. Role sudah string. Employee tetap memiliki user_id unik, FK dan kode lama. Tidak ada perubahan password wajib, pengisian data lama atau perubahan cascade lama. Jangan hapus user secara fisik. Penghapusan divisi yang mengosongkan FK dapat membuat profil belum siap.

### Penerapan dan pemulihan

1. Setelah persetujuan target, inventaris migrasi tertunda, constraint, email duplikat, Super Admin aktif dan profil lintas peran. Cadangkan dan uji restore. Hitung profil kurang lengkap secara baca-saja sebelum menambah kolom arsip.

~~~sql
SELECT u.role, COUNT(*) AS jumlah
FROM users u LEFT JOIN employees e ON e.user_id = u.id
WHERE u.role = 'employee' AND (e.id IS NULL OR e.division_id IS NULL
 OR e.join_date IS NULL OR COALESCE(TRIM(e.position),'') = ''
 OR COALESCE(TRIM(e.employee_code),'') = '')
GROUP BY u.role;
~~~

2. Hentikan sementara penulisan terkait, tinjau SQL migrasi dan jalankan migrasi Laravel terarah hanya pada target yang disetujui. Verifikasi baris kunci, kolom dan jumlah ID/relasi sebelum merilis backend dan frontend_v2 bersama. Periksa akun lama tanpa kode secara manual. Jangan mengarang kode pengganti atau menautkan ulang profil.
3. Jika gagal, batasi penulisan dan gunakan rilis kompatibel yang mempertahankan RBAC, audit dan arsip. Migrasi maju saja, tanpa down destruktif. Hindari rollback ke API lama yang dapat menghapus user. Perbaiki maju atau lakukan pemulihan cadangan yang sudah disetujui setelah rekonsiliasi transaksi baru. Skema 4.7B dan seterusnya masih rencana.

Bagian ini menggantikan keterangan sebelumnya yang bertentangan. Lihat [rencana ekstensi](EXTENSION_PLAN.md) untuk fase lanjutan.

---

Version 1.0.0 | 14 Desember 2026 | Draft for Review

## Baseline dan keputusan
MySQL 8.0.30. Pertahankan users, employees, divisions, attendances, targets, target_assignments, activities, activity_logs dan tabel pendukung Laravel. Refactor daily_reports; tambah work_schedules; marketing_post_analyses ditunda (Proposed). Berikut DDL baseline tanpa INSERT atau data pribadi.

## ERD target MVP (Proposed)
```mermaid
erDiagram
 USERS ||--o| EMPLOYEES : has_profile
 DIVISIONS o|--o{ EMPLOYEES : contains
 EMPLOYEES ||--o{ ATTENDANCES : records
 EMPLOYEES ||--o{ DAILY_REPORTS : submits
 USERS ||--o{ TARGETS : creates
 TARGETS ||--o{ TARGET_ASSIGNMENTS : contains
 EMPLOYEES ||--o{ TARGET_ASSIGNMENTS : receives
 TARGET_ASSIGNMENTS ||--o{ ACTIVITIES : records
 USERS o|--o{ ACTIVITY_LOGS : performs
```

## Existing business tables

### users
```sql
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `role` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'employee',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB;
```

### employees
```sql
CREATE TABLE `employees` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `division_id` bigint unsigned DEFAULT NULL,
  `employee_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `position` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `join_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `employees_user_id_unique` (`user_id`),
  UNIQUE KEY `employees_employee_code_unique` (`employee_code`),
  KEY `employees_division_id_foreign` (`division_id`),
  CONSTRAINT `employees_division_id_foreign` FOREIGN KEY (`division_id`) REFERENCES `divisions` (`id`) ON DELETE SET NULL,
  CONSTRAINT `employees_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;
```

### divisions
```sql
CREATE TABLE `divisions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `divisions_name_unique` (`name`)
) ENGINE=InnoDB;
```

### attendances
```sql
CREATE TABLE `attendances` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `employee_id` bigint unsigned NOT NULL,
  `attendance_date` date NOT NULL,
  `check_in_at` datetime DEFAULT NULL,
  `check_in_photo` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `check_in_latitude` decimal(10,7) DEFAULT NULL,
  `check_in_longitude` decimal(10,7) DEFAULT NULL,
  `check_in_address` text COLLATE utf8mb4_unicode_ci,
  `check_out_at` datetime DEFAULT NULL,
  `check_out_photo` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `check_out_latitude` decimal(10,7) DEFAULT NULL,
  `check_out_longitude` decimal(10,7) DEFAULT NULL,
  `check_out_address` text COLLATE utf8mb4_unicode_ci,
  `status` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'checked_in',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `attendances_employee_date_unique` (`employee_id`,`attendance_date`),
  CONSTRAINT `attendances_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;
```

### targets
```sql
CREATE TABLE `targets` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `target_value` decimal(12,2) NOT NULL,
  `unit` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `created_by` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `targets_created_by_foreign` (`created_by`),
  CONSTRAINT `targets_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;
```

### target_assignments
```sql
CREATE TABLE `target_assignments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `target_id` bigint unsigned NOT NULL,
  `employee_id` bigint unsigned NOT NULL,
  `status` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'assigned',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `target_assignments_target_id_employee_id_unique` (`target_id`,`employee_id`),
  KEY `target_assignments_employee_id_foreign` (`employee_id`),
  CONSTRAINT `target_assignments_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `target_assignments_target_id_foreign` FOREIGN KEY (`target_id`) REFERENCES `targets` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;
```

### activities
```sql
CREATE TABLE `activities` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `target_assignment_id` bigint unsigned NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `result_value` decimal(12,2) NOT NULL DEFAULT '0.00',
  `activity_date` date NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `activities_target_assignment_id_foreign` (`target_assignment_id`),
  CONSTRAINT `activities_target_assignment_id_foreign` FOREIGN KEY (`target_assignment_id`) REFERENCES `target_assignments` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;
```

### activity_logs
```sql
CREATE TABLE `activity_logs` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `event` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subject_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `properties` json DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `activity_logs_event_index` (`event`),
  KEY `activity_logs_subject_type_subject_id_index` (`subject_type`,`subject_id`),
  KEY `activity_logs_created_at_index` (`created_at`),
  KEY `activity_logs_user_id_index` (`user_id`),
  CONSTRAINT `activity_logs_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB;
```

### daily_reports
```sql
CREATE TABLE `daily_reports` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `type` enum('general','marketing') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'general',
  `report_date` date NOT NULL,
  `summary` text COLLATE utf8mb4_unicode_ci,
  `obstacles` text COLLATE utf8mb4_unicode_ci,
  `next_plan` text COLLATE utf8mb4_unicode_ci,
  `status` enum('submitted','missed_report') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'submitted',
  `submitted_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `daily_reports_user_id_report_date_type_unique` (`user_id`,`report_date`,`type`),
  CONSTRAINT `daily_reports_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;
```

### marketing_post_analyses
```sql
CREATE TABLE `marketing_post_analyses` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `daily_report_id` bigint unsigned NOT NULL,
  `platform` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `post_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `post_date` date DEFAULT NULL,
  `post_title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `views` bigint unsigned NOT NULL DEFAULT '0',
  `likes` bigint unsigned NOT NULL DEFAULT '0',
  `comments` bigint unsigned NOT NULL DEFAULT '0',
  `shares` bigint unsigned NOT NULL DEFAULT '0',
  `engagement_rate` decimal(8,2) DEFAULT NULL,
  `analysis_file` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `marketing_post_analyses_daily_report_id_foreign` (`daily_report_id`),
  KEY `marketing_post_analyses_platform_post_date_index` (`platform`,`post_date`),
  CONSTRAINT `marketing_post_analyses_daily_report_id_foreign` FOREIGN KEY (`daily_report_id`) REFERENCES `daily_reports` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;
```

## Proposed schema changes
### Phase 4.3 · perubahan setelah skema awal di atas

Migrasi maju 2026_12_17_000001_add_employee_daily_reports berhenti sebelum DDL jika daily_reports berisi baris. Minta keputusan pemetaan terlebih dahulu. Hentikan writer lama dan buat backup sebelum deployment. Migrasi tidak menghapus atau menggabungkan baris. Tidak tersedia rollback destruktif.

- daily_reports tetap memakai id, report_date DATE, submitted_at DATETIME (nullable pada skema lama, selalu diisi API), created_at dan updated_at. Tambahan wajib employee_id FK RESTRICT, title VARCHAR(255), description TEXT, deadline_at_submission DATETIME serta UNIQUE(employee_id, report_date). user_id tetap diisi dari akun, type default general, status default submitted. Kolom teks lama, unique user/tanggal/type dan FK marketing_post_analyses.daily_report_id CASCADE dipertahankan. API tidak menghapus laporan atau memakai status lama untuk monitoring.
- daily_schedule_snapshots memakai schedule_date DATE PK, start_time dan end_time TIME wajib. Waktu bisnis WIB. Cakupan dimulai pada tanggal migrasi. Snapshot yang hilang untuk masa lalu tidak direkonstruksi.
- daily_report_notes memiliki id, daily_report_id dan user_id FK RESTRICT, note TEXT, timestamps dan indeks (daily_report_id,id). Penghapusan induk atau penulis tidak menghapus catatan secara berantai.

### work_schedules — Phase 4.1 (verified on SQLite and MySQL 8.0.30)

Migration `2026_12_16_000000_create_work_schedules_table.php` creates a standalone table. Non-null columns are `id BIGINT UNSIGNED PRIMARY KEY` without auto-increment, `start_time TIME DEFAULT '09:00:00'`, `end_time TIME DEFAULT '16:00:00'` and `timezone VARCHAR(64) DEFAULT 'Asia/Jakarta'`. Both `created_at` and `updated_at` are nullable TIMESTAMP columns.

CHECK constraints require id = 1, timezone = Asia/Jakarta and 00:00:00 ≤ start_time < end_time < 24:00:00. The primary key and ID check allow at most one row. The migration inserts row 1 with timestamps using column defaults. WorkScheduleSeeder uses insertOrIgnore to initialize a missing row without overwriting edits. API requests never create or delete rows. No operational migration was run.

### Other modules

Attendance status retained for compatibility (checked_in/checked_out), not punctuality. Optional accuracy columns not present in baseline. Employee division nullable physically, required for employee role; admin roles null. Preserve history via deactivation; review cascade/restrict rules before destructive operations.

## Integrity and indexes
Existing unique constraints: email, employee user/code, division name, employee/date attendance, target/employee assignment. New daily report employee/date unique. Validate target >0, result >=0 (Proposed), dates and timestamp order. Proposed indexes: attendance_date, report_date, targets(start_date,end_date), activities(target_assignment_id,activity_date); existing audit indexes retained. Evaluate actual queries before adding.

## Migration strategy
Back up and inspect schema, data and FKs before approval. Use the Phase 4.3 preflight above. Never migrate:fresh on operational data.

[PRD](PRD.md) · [API](API.md)

## 4.7D.1 — Versi kalender

Migrasi 2026_12_22_000001_create_work_calendar.php menambah working_week_versions (effective_from DATE sebagai kunci, days JSON) dan company_holidays (id, date unik, name, description nullable). Versi pertama Senin–Jumat mulai tanggal migrasi Asia/Jakarta. Riwayat ditentukan dari versi terakhir hingga tanggal yang ditanya dan libur tanggal tersebut. Versi hari ini dapat diperbarui dengan audit, versi lampau dan hari libur lampau terkunci. daily_schedule_snapshots tetap khusus jam. Tanpa versi, resolver mengembalikan null untuk klasifikasi mingguan dan efektif. Tidak ada backfill. Terapkan migrasi sebelum menjalankan pembaca laporan baru setelah persetujuan lingkungan terkait.

## 4.7D.2 — Reservasi dan riwayat izin

Jalankan 2026_12_22_000001_create_work_calendar.php sebelum 2026_12_23_000001_create_employee_leaves.php hanya setelah persetujuan lingkungan. Tidak ada backfill. employee_leaves menyimpan pembuat asli, periode, kategori, durasi, versi, alasan, jalur privat dan pembatalan. employee_leave_days merekam semua tanggal per versi dan identitas karyawan dengan FK gabungan. Pasangan employee_id dan active_date unik. Tanggal pengecualian, revisi lama dan pembatalan tidak memegang reservasi. Tanggal efektif, nama hari libur dan snapshot lama tetap ada. employee_leave_history memuat aktor, waktu UTC, alasan perubahan dan snapshot internal, termasuk referensi lampiran lama. Akses database serta backup harus dibatasi.

Transaksi mutasi izin, kalender dan check-in mengambil lock jadwal global sebelum pemeriksaan konflik. Pergantian versi melepaskan reservasi lama dan menyimpan versi baru secara atomik. Check-in memeriksa ulang setelah lock. Audit bisnis menyimpan event, subjek dan nomor versi tanpa alasan, kategori medis atau berkas. Lampiran disimpan pada disk local privat dengan nama acak. Berkas baru dibersihkan saat transaksi gagal. Verifikasi PDF memeriksa struktur dasar dan offset referensi. Gambar didekode dengan batas pengaman 25 megapiksel. Tidak ada pemindai malware.

## 4.7E · Riwayat koreksi

2026_12_24_000001_create_attendance_corrections menambah version, manual, manual_checkout, corrected serta captured_in_at dan captured_out_at pada attendances. attendance_corrections menyimpan identitas saat transaksi, jam sebelum/sesudah, alasan opsional, waktu WIB dan referensi bukti privat. Pasangan attendance_id/version unik. Trigger menolak UPDATE dan DELETE sehingga akun migrasi MySQL perlu hak TRIGGER. Pertahankan berkas lama saat check-out baru dibuat.
