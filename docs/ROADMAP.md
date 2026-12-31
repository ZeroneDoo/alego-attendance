# Alego — ROADMAP

## 4.7C.3 · QA integrasi monitoring

Validasi MySQL terisolasi, pengelompokan sumber BFF, mutex scheduler dan optimasi kueri trafik tercatat di [QA monitoring](qa/MONITORING_QA.md). Scheduler development belum terdeteksi aktif.

## 4.7C.1 · Fondasi monitoring

Backend, scheduler, API Operator, BFF, kontrak TypeScript dan sinyal navigasi selesai dalam lingkungan uji. Migrasi development sudah tercatat pada batch 2. Verifikasi scheduler development tetap terpisah. Audit Trail tetap memakai implementasi 4.7B.3B. Dashboard dan empat halaman monitoring Operator tersedia sejak 4.7C.2.

## 4.7B.3B · Finalisasi

Audit Trail Operator hanya-baca sudah tersedia. Modul monitoring lain tetap fase berikutnya. Aktivasi hybrid development menunggu rotasi, konfirmasi login Credentials dan verifikasi backup terbaru. Mode saat ini dual.

## 4.7B.2.3 · Pengelolaan karyawan terpadu

Super Admin mengelola Admin dan Employee lewat Employee Management. Admin hanya mengelola Employee. Operator hanya memantau teknis. Employee tidak mengelola akun. Hanya seeder instalasi yang membuat Super Admin (Credentials) dan Operator (Google). Admin dan Employee memakai Google. Target hybrid belum diaktifkan.

Ketentuan ini menggantikan alur akun dahulu, Manajemen Akun terpisah, pendaftaran dan perubahan peran istimewa, serta pemberian kata sandi sementara saat registrasi. Kata sandi sementara hanya untuk pemulihan darurat Super Admin. Aturan lain tetap berlaku.

4.7C mencakup Dashboard, Traffic Analytics, Performance, System Health dan Error & Anomalies. Audit Trail sudah tersedia sejak 4.7B.3B. Gunakan Activity Log dengan daftar kolom aman seperti waktu, jenis peristiwa dan hasil. Kecualikan isi operasional, sandi, token, subjek Google mentah, foto absensi dan isi laporan. Modul baru masih tertunda. Cutover menunggu rotasi manual sandi Super Admin yang pernah terekspos dan persetujuan terpisah.

> Catatan versi terdahulu yang bertentangan dengan kebijakan di atas sudah tidak berlaku.

Version 1.0.0 | 14 Desember 2026 | Draft for Review

## Development phases
| Phase | Deliverables | Status |
|---|---|---|
| 1 Foundation | Auth, Sanctum, NextAuth, BFF, layout | Previously reported working; not retested |
| 2 Data Master | Employee, Division, automatic code, avatar, audit | Foundation developed; not retested |
| 3 Attendance | Camera/GPS, watermark, check-in/out, calendar, monitoring | Continue development |
| 4 Schedule & Daily Report | UI-R1–R4 dan laporan tiga peran tersedia. Ekstensi mengikuti urutan di bawah | Perencanaan ekstensi |
| 5 CRM | [Blueprint](crm/PRD.md) dan [urutan 5.1–5.8](crm/ROADMAP.md) | 5.2 diimplementasikan, migrasi development 5.2 tertunda |
| 6 Dashboard | Three role dashboards, summary API | Planned |
| 7 Reporting | Three report types, filters, summary, Excel/PDF, BFF binary | Planned |
| 8 QA & Release | Integration/E2E/security/responsive/performance, migration, UAT, deploy | Planned |

## Testing strategy
Unit: schedule, deadline, attendance state, target aggregate/contribution, role/date validation, report transform. Backend feature: auth/ownership, master CRUD/uniqueness/transaction, attendance concurrency, report deadline, target assignment/period, activity mutations, exports, schedule and audit. Frontend: loading/error/empty, role navigation, camera/GPS, calendar, availability, progress, download.

| E2E | Expected |
|---|---|
| Employee login → check-in → report → edit → checkout → history → logout | Valid personal workflow |
| Admin target 100 → assign A/B → A adds 60, B adds 50 | 110%, no approval, export valid |
| Admin report filter → Excel/PDF | Files match all filtered rows |
| Employee attempts admin URL/other employee data/unassigned target | All rejected |
| Check-in 10:30, report 11:00, edit 15:30, edit 16:01 | First two report operations succeed, last rejected |

Edge cases: camera/GPS denied or timeout, low accuracy warning (policy TBD), upload/database failure cleanup, concurrent duplicates, checkout without check-in, clock manipulation, target not started/ended, overachievement, zero target, empty/failed export, future calendar days, reverse geocoding failure (retain coordinates), midnight rules TBD.

## Definition of Done
- [ ] Authentication and role authorization
- [ ] Employee and Division management; automatic code
- [x] Configurable global schedule via Laravel API (4.1)
- [x] Schedule frontend integration (4.2)
- [ ] Check-in/out selfie GPS and permanent watermark
- [ ] Duplicate attendance prevention; calendar and monitoring
- [x] 4.3 Laravel Daily Report, deadline snapshots, monitoring and administrative notes
- [x] 4.4–4.5 Daily Report BFF, Employee UI and read-only notes on own detail
- [x] 4.6–4.7 Daily Report dashboards, admin monitoring, notes list and textarea, create and author-only edit/delete
- [x] Shared Skeleton, safe plain-text rendering and targeted per-report notes cache invalidation
- [ ] Collective target creation and assignment
- [ ] Activity tanpa persetujuan dan progres CRM 0–100% berdasarkan bobot setara Task utama.
- [ ] Three role dashboards
- [ ] Attendance, Daily Report and Target reporting
- [ ] Excel and PDF export
- [ ] Activity Logs
- [ ] Authorization/ownership, responsive and migration tests
- [ ] Security/privacy requirements and release-blocking decisions resolved
- [ ] UAT approved

## Post-MVP
Event Planning: confirmed future fields name, location, date, requirements. Proposed description, PIC, assigned employees, budget, checklist, timeline, progress, attachments. Separate entities events, event_assignments, event_requirements, event_checklists, event_attachments; no MVP migration. Work Management may group target and event types.

Customer Management masuk lingkup 5.1. Tetap di luar MVP saat ini yakni Individual Target, pengingat, analitik lanjutan, laporan terjadwal, shift, jadwal per divisi, PWA, kalender acara dan analisis pemasaran.

## Release blockers
See [PRD open decisions](PRD.md#9-risks-assumptions-dan-open-decisions). No actual code, migrations or tests executed for this documentation.


## Backlog setelah fondasi jadwal

- Peningkatan visual kartu ringkasan absensi dengan warna semantik, ikon dan label untuk check-in, check-out dan belum check-in tanpa mengubah perhitungan.
- Pencatatan izin terkonfirmasi masuk Phase 4.7D.2.
- Daily Report memakai Skeleton bersama dan tidak memerlukan drag and drop. Evaluasi dnd-kit hanya jika Target dan Activity membutuhkan Kanban, pengurutan atau interaksi seret dan lepas.

### Laporan harian · 4.6–4.7

4.6–4.7 · Monitoring laporan, catatan administratif dan ringkasan tiga dashboard diimplementasikan. Hasil QA dan batas verifikasi tercatat di PROGRESS. Regresi lintas modul tetap dijadwalkan pada 4.8.

## Urutan UI sebelum Phase 4.8 · 17 Desember 2026

| Tahap | Fokus | Status |
|---|---|---|
| UI-R1 · Foundation and Shell | Token, motion, komponen bersama, sidebar dan topbar | Implementasi selesai |
| UI-R2 · Dashboard Rebuild | Dashboard tiap peran berdasarkan referensi baru | Implementasi selesai |
| UI-R3 · Attendance and Daily Report | Konsistensi visual absensi dan laporan harian | Implementasi selesai |
| UI-R4 · Application Consistency | Konsistensi antarmodul dan tampilan responsif | Implementasi dan QA terfokus selesai, menunggu tinjauan |
| Phase 4.8 · Comprehensive Integration and Regression QA | Setelah 4.7F | Belum dimulai |

## Urutan Phase 4 setelah UI-R4

[Rencana ekstensi](EXTENSION_PLAN.md) mendahului QA menyeluruh. Phase 5–8 tetap mengikuti tabel utama.

| Phase | Lingkup | Status |
|---|---|---|
| 4.7.0 | Requirements and Architecture Planning | Dokumentasi selesai |
| 4.7A | Operator Role, RBAC and Account Management | Implementasi dan QA terarah selesai, belum diterapkan ke DB operasional |
| 4.7B | Autentikasi hybrid | 4.7B.3A selesai di development. Backup teruji, migrasi hybrid diterapkan, preview baca-saja. Tetap dual. Menunggu rotasi manual pemilik Super Admin, konfirmasi login ulang dan persetujuan cutover terpisah. |
| 4.7C.1 | Monitoring backend dan observabilitas | Teruji, migrasi tercatat |
| 4.7C.2 | UI monitoring Operator | Dashboard, trafik, performa, kesehatan dan anomali terimplementasi |
| 4.7D.1 | Working Days and Holiday Calendar | Rencana |
| 4.7D.2 | Employee Leave Management | Rencana |
| 4.7E | Attendance Correction and Audit Trail | Selesai, migrasi development batch 5 |
| 4.7F | Dashboard and Daily Report Integration | Selesai, QA terarah sintetis |
| 4.8 | Comprehensive Integration and Regression QA | Belum dimulai |

### 4.7B.3C · Status development

Aktivasi sudah diizinkan. Kedua layanan masih dual setelah rotasi kedua. Tunggu login Credentials terbaru dan konfirmasi Artisan, lalu validasi empat peran dalam hybrid sebelum fase berikutnya.

## 4.7D.1 — Kalender dan Pengaturan

Implementasi serta validasi terisolasi selesai. Migrasi development menunggu persetujuan. D.2 dan koreksi absensi belum dimulai.

## 4.7D.2 — Izin karyawan

Implementasi dan pengujian terisolasi selesai. Penerapan ke development memerlukan persetujuan migrasi D.1 lalu D.2. Koreksi absensi dan integrasi dashboard menyeluruh tetap di fase berikutnya.

## 4.8C — Status akhir Phase 4

Implementasi hingga 4.7F dan QA otomatis 4.8A/B selesai dalam cakupan terdokumentasi. [QA manual dan verifikasi produksi](qa/RELEASE_CHECKLIST.md) masih tertunda. Phase 5 CRM siap dimulai setelah persetujuan dan belum dikerjakan.

## DOC-03 · Acuan terbaru

Untuk prioritas terkini ikuti [roadmap produk](product/ROADMAP.md) dan [urutan implementasi usulan](development/BACKLOG.md). Bagian terdahulu dipertahankan sebagai riwayat.
