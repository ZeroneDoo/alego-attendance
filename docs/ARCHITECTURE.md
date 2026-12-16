# Alego — ARCHITECTURE

Version 1.0.0 | 14 Desember 2026 | Draft for Review

## Stack and architecture
Next.js 16, TypeScript, React, Tailwind CSS, TanStack Query, NextAuth, Lucide React; Laravel REST API, Sanctum, MySQL 8, file storage. Backend source of truth.
```mermaid
flowchart TD
 Browser --> Presentation --> DataLayer --> BFF --> Laravel
 BFF --> NextAuth
 Laravel --> Middleware --> UseCases --> Repository --> MySQL
 UseCases --> Storage
 UseCases --> ExportService
```
Browser uses BFF; token server-side only. Controller thin, Form Request validation, middleware/policy authorization, use case orchestration, repository persistence, service reusable logic.

## Frontend structure (Proposed)
```text
src/
  app/(auth)/login/
  app/(dashboard)/{dashboard,employees,divisions,attendance,daily-reports,targets,reporting,activity-logs,settings}/
  app/api/{auth,bff}/
  features/{auth,employee,division,attendance,daily-report,target,reporting,work-schedule}/
  components/ lib/ providers/ hooks/ types/
```
Each feature: `data/repositories`, `data/types`, `presentation/components`, `presentation/hooks`, `presentation/pages`. Hook query keys separate from repository. Flow: page → component → TanStack Query → repository → API client → BFF → Laravel.

Query keys: attendance all `["attendances"]`, lists append `list`, list append params; details append `detail`, detail append id; mine append `mine`, today append `today`.

| Mutation | Invalidation |
|---|---|
| Check-in | Attendance, dashboard, daily report availability |
| Check-out | Attendance, dashboard |
| Daily report create/update | Report, dashboard, reporting |
| Activity create/update/delete | Activity, target progress, dashboard |
| Assignment | Target detail, assigned targets |
| Schedule | Schedule, availability, dashboard |
| Employee/division | Master data, related employee/dashboard |

Clear or isolate private cache on logout/account switch. Handle loading, empty, error, unauthorized, forbidden, disabled and pending states.

## Backend structure (Proposed)
`app/Http/{Controllers,Requests,Resources,Middleware}`, `Interfaces`, `Repositories`, `UseCases/{Employee,Division,Attendance,DailyReport,Target,Activity,Reporting}`, `Services`, `Models`, `Policies`, `Providers`, `Helpers`. Repository interfaces per feature. Services: ActivityLogService, AttendancePhotoService, WorkScheduleService, TargetProgressService, ReportingService, ExcelExportService, PdfExportService.

Transactions for user/profile create/update, target + initial assignment, atomic audit, attendance multi-record operations. Storage requires compensating cleanup on database failure. Unique constraints and atomic conditional updates prevent duplicate check-in/out and reports.

## Storage and export
Private attendance check-in/out and export storage; public avatars (Proposed). Authorize photo reads, validate actual MIME/content/size, backend filenames, permanent watermark with server time. No continuous GPS tracking. Retention TBD.

Export Laravel → BFF binary → browser download. Excel MIME `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, PDF `application/pdf`. Example `alego-attendance-2026-12-01_2026-12-31.xlsx`. Recommended packages maatwebsite/excel, barryvdh/laravel-dompdf, intervention/image; verify PHP/Laravel compatibility.

## Non-functional requirements
Security: HTTPS, secure password hash, server-only token, backend authorization, input validation, rate limiting, upload checks, filtered logs, private photos, CSRF protection for BFF mutations, inactive account denial.
Performance (Proposed): API P95 ≤1s, dashboard ≤3s under defined conditions; pagination, no N+1, image compression, optimized reports, large export isolation. Load targets TBD.
Responsive: mobile-first attendance, calendar, tables with scroll/card, forms without horizontal zoom; test 360/390/768/1024/1440px. Accessibility: labels, readable errors, keyboard, focus, contrast, not color-only; WCAG 2.2 AA principles proposed.
Reliability: transaction, duplicate prevention, file cleanup, consistent errors, backup and tested restore; failed exports never modify source data. Maintainability: modular layers, type safety, shared client, centralized validation, automated tests.
Privacy: selfie/GPS for attendance only; inform users, restrict access, define retention. Evidence is not biometric identity verification or tamper-proof location.

[PRD](PRD.md) · [API](API.md) · [Database](DATABASE.md)


## Implementasi navigasi dan BFF — Phase 2.5.1

Frontend aktif menggunakan frontend_v2/lib/navigation.ts untuk membedakan halaman tersedia, dalam pengembangan dan ditolak pada sidebar dan layout. Laravel tetap memeriksa akses API. BFF hanya memakai handler eksplisit untuk auth/me, auth/logout, employees dan divisions beserta detail kedua resource. Tidak ada proxy catch-all. Keputusan ini tidak mengubah kontrak API Laravel.

## Implementasi Phase 3.1 — Attendance Laravel

- Route eksplisit di `backend/routes/api.php` memakai Sanctum dan RoleMiddleware. Request personal terikat pada `User::employee()`. `User::attendances()` melalui Employee. Detail dan stream foto menyaring cakupan di repository sebelum membaca file. Error Attendance dipetakan ke envelope JSON oleh handler khusus path Attendance di `bootstrap/app.php`.
- CheckInRequest dan CheckOutRequest menerapkan aturan upload yang sama. RecordAttendanceUseCase menetapkan tanggal dan waktu dari server, menyimpan foto melalui AttendancePhotoService, lalu menjalankan operasi repository dan ActivityLogService dalam transaksi yang sama. Hanya event, subjek dan metadata audit standar yang dicatat, tanpa salinan atribut foto/GPS.
- MySQL menggunakan constraint yang sudah ada `attendances_employee_date_unique(employee_id, attendance_date)` dan FK employee_id ke employees.id. Check-in memakai insert dengan penanganan pelanggaran unique. Check-out mengambil baris dengan SELECT FOR UPDATE dan melakukan update bersyarat check_out_at IS NULL. Kegagalan transaksi memicu penghapusan hanya foto baru. Storage dan database tidak memiliki transaksi terdistribusi. Pemadaman proses mendadak dapat meninggalkan file yatim.
- Foto diproses dengan PHP GD, dukungan JPEG, PNG, WebP, FreeType dan font TTF yang dapat dibaca. Konfigurasikan `ATTENDANCE_FONT_PATH` bila font bawaan platform tidak tersedia atau nama pengguna membutuhkan cakupan karakter lain. Default Windows memakai Arial, Linux memakai DejaVu Sans. Server mendekode dan mengodekan ulang gambar sebagai JPEG, sisi terpanjang konten maksimum 1600 piksel. Kanvas minimal 640 piksel lebar menyediakan ruang untuk nama, waktu dengan offset, serta koordinat tujuh desimal. Tanpa layanan geocoding. Batas validasi saat ini 5 MiB dan 4096 piksel per sisi.
- Disk local di storage/app/private menyimpan file baru dengan UUID. Pembacaan kompatibilitas memeriksa disk public hanya untuk referensi lama dengan pola UUID yang dikenal. API tidak mengembalikan URL penyimpanan. Bila deployment lain memiliki file lama yang sudah bisa diakses lewat web server, URL lama harus dibatasi secara terpisah. Tidak dilakukan migrasi file.
- MonitorAttendanceUseCase menyusun ringkasan per hari. AttendanceRepository memakai populasi Employee yang difilter, eager loading untuk baris pada halaman dan agregasi SQL seluruh populasi untuk ringkasan. Kalender dan baris monitoring bersifat sparse. Cocokkan data pada attendance_date. Tidak ada inferensi kewajiban hadir, hari kerja atau keterlambatan.
- Kontrak terperinci berada di [API.md](API.md). Tidak ada handler BFF Attendance atau perubahan frontend dalam Phase 3.1.

## Phase 3.2 — Integrasi data Attendance

- Di `frontend_v2/features/attendance`, hook memanggil repository lalu service melalui `bffRequest`. Sepuluh handler eksplisit di `app/api/bff/attendances` memakai `handleBffRequest` dan token NextAuth sisi server. `apiFetch` menyediakan respons mentah untuk streaming foto. Respons JSON diproses melalui `readApiJson`.
- `presentation/hooks/useAttendances.ts` menyediakan `useAttendances`, `useAttendanceDetail`, `useAttendanceMonitoring` untuk admin dan super admin. Employee memakai `useMyAttendance`, `useMyAttendanceDetail`, `useTodayAttendance`, `useAttendanceCalendar`, `useCheckIn` dan `useCheckOut`. Query memerlukan profil aktif sesuai role. Laravel tetap menentukan hak akses.
- `attendance.keys.ts` memisahkan cache berdasarkan prefiks `["attendances", userId]`, cakupan `mine` atau `admin`, operasi serta filter, ID atau bulan. Query tidak mengulang 4xx. Mutasi tanpa retry atau pembaruan optimistis menginvalidasi prefiks pengguna setelah sukses. Perubahan sesi memakai mekanisme QueryClient aplikasi yang sudah ada.
- Kalender hanya memuat catatan yang ada. Gunakan summary server lintas halaman. Jumlah checked_out termasuk dalam checked_in. Nilai no_check_in tidak menyatakan pelanggaran.

## Phase 3.3 — Absensi Employee

Halaman Employee memakai hook personal. AttendanceCapture membatasi kamera dan lokasi pada sesi dialog. Mutasi dan query hari ini memakai networkMode always agar upaya offline gagal langsung dan tidak menunggu koneksi untuk mengirim foto. Selain saat sukses, mutasi menginvalidasi cache Attendance pengguna saat hasil pengiriman perlu dikonfirmasi ulang, kecuali 401 dan 403. Detail memuat foto privat hanya saat dibuka.

## Phase 3.4 — Monitoring Admin dan Super Admin

Rute /attendance memilih tampilan melalui CurrentUser setelah pemeriksaan akses layout. Employee tetap memakai halaman personal. Admin dan Super Admin memakai useAttendanceMonitoring dengan per_page=1 untuk membaca today dari server, lalu week_start hari Senin untuk matriks dan ringkasan. Pergantian hari dalam minggu yang sama memakai summary yang sudah dimuat. Halaman matriks mengikuti pagination employees. Pencarian memakai useEmployees dengan role employee dan meneruskan employee_id pilihan. Filter divisi memakai useDivisions. AttendanceDetailModal memakai query detail sesuai peran dan memuat gambar privat langsung dari BFF ketika dibuka.

## Phase 3.5 — Absensi pada dashboard

ManagementSummary mempertahankan seluruh Employee dan divisi dari master data. AttendanceOverview membaca today melalui query monitoring yang sama dengan halaman administratif. Permintaan kedua memakai week_start dan per_page=1 untuk memperoleh summary tujuh hari pada populasi aktif. Ringkasan hari ini dan AttendanceChart membaca respons kedua. Distribusi memakai checked_out, awaiting_check_out dan no_check_in. Grafik menghitung check-in per tanggal untuk akun yang aktif saat ini. Tanggal mendatang tidak diberi nilai.

AttendanceSnapshot memakai useTodayAttendance, useAttendanceCalendar dan halaman pertama useMyAttendance (10 catatan, 3 ditampilkan). Tautan menuju /attendance sesuai peran. Kamera, GPS dan foto tetap di halaman absensi. Semua query memakai cache Attendance per pengguna yang sudah ada. useDayChange menjadwalkan satu invalidasi saat pergantian tanggal WIB berdasarkan tanggal respons server. Jam perangkat hanya menentukan waktu pemicu. Tidak ada polling atau endpoint baru.

## Phase 3.6A — Pergantian hari

Hook bersama `features/attendance/presentation/hooks/useDayChange.ts` digunakan pada halaman personal, monitoring dan kedua jenis dashboard. `watchDayChange` di `attendance.ts` memeriksa batas WIB melalui timer serta event pageshow, focus dan visibilitychange. Setiap pemasangan memicu paling banyak satu invalidasi untuk tanggal server tersebut. Listener dilepas saat halaman berganti. Tidak ada polling atau perubahan aturan lintas tanggal.

## Work Schedule — Phase 4.1

WorkScheduleController memakai GetWorkScheduleUseCase dan UpdateWorkScheduleUseCase melalui WorkScheduleRepositoryInterface yang diikat oleh RepositoryServiceProvider. UpdateWorkScheduleRequest hanya meneruskan dua jam tervalidasi. Repository membaca ID 1, menyimpan HH:mm dengan detik 00 dan mengunci baris dengan lockForUpdate saat PUT di MySQL. Perubahan dan ActivityLogService.recordUpdated berada dalam satu transaksi. Event work_schedule.updated memuat user_id, subject_type App\Models\WorkSchedule, subject_id 1, serta properties.changes.old dan new berisi kedua jam HH:mm. Nilai identik tidak mengubah timestamp atau log. Kegagalan audit membatalkan transaksi.

### Phase 4.3 · tenggat laporan dan catatan

DailySchedule mencatat jadwal saat migrasi, check-in sukses, perubahan jadwal dalam transaksi, dan pukul 00:00 Asia/Jakarta melalui Laravel Scheduler. Jalankan artisan schedule:run setiap menit. Hanya tanggal berjalan yang di-upsert. Bila scheduler terhenti, check-in dan perubahan jadwal tetap memicu snapshot. Tanpa snapshot historis tidak ada asumsi jam. Attendance tetap bebas jam kerja.

DailyReportUseCase mengunci work_schedules ID 1 sebelum menulis, lalu laporan milik sendiri saat edit. Waktu dibaca setelah kunci diperoleh. Kunci global menyederhanakan konsistensi perubahan jadwal tetapi menserialkan penulisan. Unique database menangani duplikasi. Monitoring memakai LEFT JOIN terhadap populasi karyawan dan agregat sebelum pagination. ReportNoteUseCase memeriksa induk dan mengunci catatan saat ubah/hapus. ActivityLogService mencatat daily_report.created/updated dan daily_report_note.created/updated/deleted dalam transaksi yang sama tanpa menyalin isi laporan atau umpan balik.

Phase 4.4–4.5 memakai daftar catatan hanya baca di detail pribadi. Phase 4.6–4.7 menambahkan daftar, textarea dan tambah/edit/hapus sesuai penulis. Gunakan Skeleton bersama, render teks biasa tanpa HTML, pisahkan cache TanStack Query per akun, role, report ID dan halaman. Invalidasi hanya daftar catatan laporan terkait setelah mutasi catatan.

## Work Schedule frontend · Phase 4.2

/settings memakai AccountContent dan pageAccess untuk super_admin. WorkSchedulePage memakai TanStack Query dalam QueryProvider per akun, scheduleRepository, scheduleService, bffRequest dan route GET/PUT khusus work-schedule. Laravel memegang otorisasi. Form memisahkan draf dari data tersimpan. PUT tidak diulang otomatis, membatalkan pembacaan yang masih berjalan setelah sukses dan menempatkan hasil server pada cache akun. Tidak ada fallback jam lokal.

## Daily Report · Phase 4.4–4.5

Halaman → useReports → reportRepository → reportService → bffRequest → route eksplisit → handleBffRequest → Laravel. Kunci TanStack Query dibatasi ID akun dan personal/admin, lalu jenis data, ID serta filter. Check-in/out menginvalidasi today. Simpan laporan menyegarkan today, halaman riwayat dan detail terkait. Mutasi catatan hanya menginvalidasi halaman catatan admin laporan tersebut. Tidak ada retry mutasi atau perubahan optimistis.

Today dibaca saat mount, fokus, kembali terlihat, klik Perbarui status, tenggat dan tengah malam WIB. Interval latar depan 60 detik hanya untuk today. Timer menggunakan selisih server_now dengan deadline_at atau pergantian hari. Perubahan jadwal dapat terlambat terlihat hingga refetch berikutnya ditambah latensi. Server memutuskan setiap penulisan. Timeout klien 15 detik. Jika hasil ambigu, baca ulang sebelum mencoba lagi dan bandingkan dengan draf. Draf hanya di memori untuk tanggal aktif, tidak dipindahkan ke hari atau akun lain.

### Laporan harian · 4.6–4.7

/daily-reports memilih tampilan berdasarkan akun aktif. Kunci cache memisahkan akun, lingkup personal/admin, filter dan halaman. Monitoring hari ini diperbarui saat fokus, batas waktu, pergantian WIB dan tiap 60 detik di latar depan. Tanggal historis tetap dipilih tanpa polling. Mutasi catatan tanpa retry otomatis menyegarkan halaman catatan laporan tersebut. Jika respons tidak pasti, periksa catatan tersimpan sebelum mencoba lagi. Laravel tetap memeriksa penulis.
