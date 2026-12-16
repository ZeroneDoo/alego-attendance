# Alego — DATABASE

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

