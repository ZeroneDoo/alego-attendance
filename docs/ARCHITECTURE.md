# Alego — ARCHITECTURE

Untuk perubahan bertahap ikuti [dependensi implementasi](development/MODULE_DEPENDENCIES.md) dan [strategi migrasi](development/MIGRATION_STRATEGY.md). Status saat ini mengikuti [audit arsitektur](development/ARCHITECTURE_AUDIT.md).

## 4.7C.1 · Pengumpulan dan operasi

MeasureApi mencatat sekali pada terminasi Laravel, dari awal middleware sampai terminasi termasuk pengiriman respons sesuai server. Satu upsert atomik per permintaan yang dihitung. Kegagalan pencatatan dilewati tanpa retry. Tidak ada data mentah, parameter URL, header, IP mentah, isi respons atau payload autentikasi di tabel monitoring. Pola router Laravel menggantikan parameter dinamis. Rute tak dikenal masuk unmatched. Probe, aset statis, monitoring, telemetri, login Credentials dan pertukaran internal dikecualikan. Panggilan API latar belakang tetap dihitung sebagai permintaan API. Sukses berarti 2xx, persentase galat adalah (4xx + 5xx) / total × 100. Redirect masuk total. p95 memakai batas atas bucket pertama pada peringkat ceil(0,95 × n). Batas dalam ms adalah 50, 100, 250, 500, 750, 1000, 1500, 2000, 3000, 5000 dan 10000. Di atas itu p95_ms null dan p95_overflow true.

Sinyal halaman hanya dari layout terautentikasi yang terlihat untuk perubahan pathname yang diizinkan, tanpa mengirim URL. Reload dihitung kembali, prefetch, perubahan query, fokus dan refetch pada path yang sama tidak dihitung ulang. Sinyal bersifat indikatif dan bisa hilang atau dikirim ulang klien. Pengunjung unik dihitung sekali per rentang, peran mengacu pada saat kunjungan sehingga jumlah antarperan bisa tumpang tindih. Aktif berarti mengirim kunjungan dalam lima menit, bukan sekadar memiliki sesi. Ringkasan WIB hari ini, minggu mulai Senin dan bulan berjalan dibatasi retensi. Sesi menghitung grant aplikasi Sanctum aktif yang belum kedaluwarsa, sesuai mode dan status akun, termasuk sesi terbatas yang sah. Tidak membuktikan tab terbuka.

Setelah persetujuan migrasi, gunakan Laravel Scheduler yang sudah ada dengan schedule:run setiap menit atau schedule:work lokal. Periksa schedule:list, heartbeat dan jalannya prune. MONITORING_ENABLED=false menghentikan pengumpulan dan evaluasi, bukan retensi. Pengaturan di config/monitoring.php. Evaluasi lima menit penuh sebelumnya setiap menit. Ambang default:

- Sedikitnya 5 penolakan login 401 oleh ExchangeGuard per sumber HMAC. NextAuth mengirim penanda HMAC dengan domain terpisah untuk token CSRF Credentials yang telah divalidasi atau ID akun Google terverifikasi. ExchangeGuard hanya menerima penanda dari pertukaran server terautentikasi. Laravel menghitung HMAC kedua sebelum agregasi. Penanda hilang atau cacat tetap menghasilkan audit 401 tanpa agregasi per sumber. IP dan header forwarding tidak dipakai.
- Lebih dari 5 persen 5xx atau p95 di atas 1500 ms dengan minimal 20 permintaan.
- Volume minimal 20 dan lebih dari tiga kali rata-rata jendela jam yang sama pada tujuh hari sebelumnya, minimal tiga hari dengan trafik.
- Heartbeat terlambat lebih dari 180 detik. Endpoint health menunjukkan unknown sebelum bukti pertama, degraded setelah 120 detik dan unavailable setelah 180 detik. Insiden jeda dicatat saat scheduler kembali, bukan saat seluruh layanan mati.

Satu insiden per kategori. occurrences menghitung evaluasi positif, pulih pada evaluasi negatif, muncul kembali dalam 600 detik membuka insiden yang sama. Tidak ada pemblokiran atau notifikasi. Endpoint health yang berhasil membuktikan Laravel dapat melayani permintaan. Database menggunakan SELECT 1, cache bersama membaca penanda scheduler berumur maksimal 300 detik, penyimpanan privat lokal memeriksa izin baca dan tulis direktori. Tanpa bukti, status unknown atau degraded. Autentikasi juga membutuhkan database sehingga kegagalan total dapat membuat endpoint tidak terjangkau. Tidak ada klaim kesehatan Next.js atau infrastruktur host.

## 4.7B.2.3 · Pengelolaan karyawan terpadu

Super Admin mengelola Admin dan Employee lewat Employee Management. Admin hanya mengelola Employee. Operator hanya memantau teknis. Employee tidak mengelola akun. Hanya seeder instalasi yang membuat Super Admin (Credentials) dan Operator (Google). Admin dan Employee memakai Google. Target hybrid belum diaktifkan.

Ketentuan ini menggantikan alur akun dahulu, Manajemen Akun terpisah, pendaftaran dan perubahan peran istimewa, serta pemberian kata sandi sementara saat registrasi. Kata sandi sementara hanya untuk pemulihan darurat Super Admin. Aturan lain tetap berlaku. Laravel memeriksa ulang aktor dan cakupan target setelah mengunci transaksi. Perubahan email menghapus verifikasi dan tautan Google. Perubahan identitas mencabut sesi dan membatalkan callback lama. Setelah perubahan email atau peran, akun terkelola hanya dapat menggunakan Google dalam dual.

Pada instalasi kosong setelah migrasi, berikan ALEGO_BOOTSTRAP_EMAIL, ALEGO_BOOTSTRAP_PASSWORD dan ALEGO_BOOTSTRAP_OPERATOR_EMAIL lewat lingkungan proses server privat saat menjalankan php artisan db:seed. Gunakan email berbeda dan sandi permanen unik minimal 8 karakter, maksimal 72 byte. Jangan simpan di cache konfigurasi atau log. Lepaskan variabel setelah bootstrap. Hanya dua akun dibuat dalam transaksi dengan kunci dan audit. Demo memerlukan ALEGO_BOOTSTRAP_DEMO=true di local/testing. Jika pengguna sudah ada, seeder tidak mengubah atau menambah akun. Tanpa email bootstrap seeder berhenti, konfigurasi yang bertentangan ditolak. Jangan gunakan seeder untuk pemulihan.

> Catatan versi terdahulu yang bertentangan dengan kebijakan di atas sudah tidak berlaku.

## Hybrid 4722

Kebijakan final menggantikan Google-only dan recovery Google Super Admin. AUTH_MODE=hybrid harus sama di kedua server. Mode dual masih berjalan di development. NextAuth mempertahankan nonce, state, PKCE, callback dan pemeriksaan internal. Laravel IdentityMode merupakan otoritas. Dalam transaksi Credentials, pengguna dikunci lalu hash serta role diperiksa. Google memeriksa identitas dan revisi akun di dalam alur exchange sebelum tautan. Validasi ulang berlangsung saat resolusi sesi dan pemeriksaan bearer Sanctum. Sesi mode lama tidak diterima oleh hybrid. Semua perangkat memiliki tenggat absolut 24 jam. Perubahan otoritas mencabut seluruh sesi target. Logout hanya mencabut sesi terkait.

| Role | Credentials | Google |
|---|---|---|
| super_admin | Ya | Tidak |
| operator | Tidak | Ya |
| admin | Tidak | Ya |
| employee | Tidak | Ya |

Kata sandi sementara berasal dari 24 byte acak menjadi 48 karakter heksadesimal dan kedaluwarsa dalam 24 jam. Hanya hash bcrypt disimpan. Minimum permanen 8 karakter, maksimum 72 byte termasuk karakter multibyte, tanpa NUL, berbeda dari saat ini, konfirmasi wajib, tanpa kedaluwarsa berkala. Kata sandi lama tidak direset otomatis. Penyerahan langsung setelah memverifikasi penerima melalui kanal aman terpisah. Jangan rekam terminal, gunakan email, atau simpan tangkapan layar. Bila respons hilang, periksa daftar atau detail akun sebelum tindakan lain. Gunakan recovery jika pembuatan atau promosi berhasil tetapi rahasia hilang. Frontend tidak mengulang mutasi otomatis dan hanya menyimpan ID hasil di cache mutasi.

### Recovery khusus hybrid

Hanya petugas dengan akses OS resmi di terminal privat backend. Verifikasi pemilik dan ID akun Super Admin yang ada. Jalankan **php artisan alego:recover-super-admin ID --reset-password**. Konfirmasi reset, masukkan email terdaftar, periksa ID saat konfirmasi aktivasi dan revokasi. Rahasia tampil sekali setelah commit. Audit memuat operator server. Akun diaktifkan, tautan Google lama dibersihkan, semua sesi dicabut. Pemilik wajib login Credentials, mengganti kata sandi dan login kembali. Tidak ada promosi atau sesi otomatis. Opsi --replace-email dan reaktivasi lama tanpa reset ditolak pada hybrid. Uji dahulu dengan akun khusus uji, jangan korbankan satu-satunya admin aktif.

### 4.7B.3A · Rotasi manual development dalam dual

Pada 18 Desember 2026 langkah backup dan migrasi lokal di bawah sudah selesai. Jangan jalankan ulang seeder, migrasi atau pemulihan backup untuk mengganti kata sandi. Backup memuat data pribadi dan materi autentikasi. Jaga ACL privat dan jangan unggah ke Git. Jika pemulihan dibutuhkan, verifikasi SHA-256, pulihkan pada instance terpisah, rekonsiliasi perubahan setelah backup dan cegah pemakaian kembali hash lama, sesi dan nonce sebelum memulihkan layanan.

1. Pemilik Super Admin menggunakan perangkat tepercaya. Keluar dari sesi Google atau gunakan jendela privat baru. Buka http://localhost:3000/login dan gunakan ikon perisai Akses Super Admin di kanan atas panel login untuk membuka formulir email dan kata sandi. Pastikan Laravel lokal aktif di port 8000 dan /up merespons 200. Jangan gunakan Google atau memasukkan kata sandi ke chat, terminal, log atau rekaman layar.
2. Buka menu akun kanan atas → Ganti kata sandi saya atau http://localhost:3000/password. Jika tautan tidak terlihat, pastikan sesi Credentials Super Admin aktif. Jangan mengubah mode atau memakai recovery untuk mengatasi sesi Google.
3. Masukkan kata sandi saat ini, lalu kata sandi permanen baru dua kali. Gunakan pengelola kata sandi tepercaya untuk membuat dan menyimpan nilai unik. Minimal 8 karakter, maksimal 72 byte UTF-8, tanpa NUL, berbeda dari nilai sebelumnya. Klik **Simpan kata sandi** sekali.
4. Semua sesi akun termasuk Google dicabut. Tautan Google tetap ada. Setelah kembali ke login, gunakan formulir Credentials baru dan pastikan halaman Karyawan terbuka. Periksa perangkat lama meminta login ulang. Jika hasil jaringan ambigu, jangan ulangi operasi sebelum memeriksa status dan mencoba login baru.
5. Pemeriksa berwenang dapat membaca metadata berikut pada database lokal. Cocokkan waktu dengan rotasi dan pastikan flag wajib ganti bernilai 0 serta waktu kedaluwarsa kosong. Jangan bagikan isi tabel akun atau payload audit.

```sql
SELECT u.password_changed_at, u.must_change_password, u.password_expires_at,
       MAX(a.created_at) AS last_password_audit
FROM users u LEFT JOIN activity_logs a
  ON a.user_id = u.id AND a.event = 'auth.password.changed'
WHERE u.role = 'super_admin' AND u.is_active = 1
GROUP BY u.id, u.password_changed_at, u.must_change_password, u.password_expires_at;
```

Hentikan sampai pemilik mengonfirmasi login ulang. Preview membaca jumlah kandidat berdasarkan keberadaan hash, bukan kekuatan kata sandi. Sebelum aktivasi terpisah, perbarui backup setelah rotasi dan verifikasi lagi kesiapan recovery serta tiga role Google. Perintah reset kata sandi khusus hybrid tidak tersedia di dual.

### Runbook development setelah persetujuan

1. Tahan cutover. Dapatkan izin migrasi dan perubahan kata sandi terkendali. Pastikan target Laravel local, MySQL loopback dan nama database development. Periksa php artisan migrate:status. Harus hanya ada migrasi hybrid yang direncanakan setelah 4.7A dan B. Hentikan bila berbeda.
2. Batasi akses dan hentikan penulisan. Buat dump InnoDB --single-transaction dengan kredensial privat, direktori terbatas di luar Git. Verifikasi status, SHA-256, struktur dan pemulihan di MySQL sementara. Bandingkan jumlah dan digest kolom lama sebelum dan setelah migrasi. Jangan gunakan backup lama tanpa rekonsiliasi. Setelah izin jalankan php artisan migrate --path=database/migrations/2026_12_20_000001_hybrid_credentials.php. Jangan jalankan seeder.
3. Dalam dual terbatas, verifikasi Super Admin aktif dengan Credentials dan siapkan akun recovery uji. Kata sandi seeder lama diketahui di bawah batas dan pernah tersimpan di source. Setelah persetujuan, pemilik masuk dengan Credentials dan mengganti di /password, lalu masuk ulang. Periksa juga risiko hash lama akun lain selama dual. Verifikasi email dan login Google masing-masing role lain. Periksa status tertaut dan waktu login tanpa mencatat identitas pribadi.
4. Dari backend jalankan **php artisan alego:prepare-hybrid ID** untuk pratinjau ID terdampak dan jumlah kandidat permanen. Verifikasi recovery dan ketersediaan admin permanen. Dapatkan persetujuan cutover terpisah. Selama pemeliharaan hentikan akses web dan worker. Jalankan perintah yang sama dengan **--apply**. Konfirmasi izin, backup dan recovery lalu verifikasi password permanen melalui prompt tersembunyi. Perintah memeriksa kembali daftar dan akun di bawah lock, menghapus tautan Super Admin, mencabut semua sesi pratransisi, membatalkan nonce tertunda dan mencatat audit. Pengulangan tanpa perubahan tidak membuat audit baru.
5. Dalam jendela tertutup ubah hanya backend/.env dan frontend_v2/.env.local menjadi hybrid. Bersihkan cache konfigurasi Laravel dengan php artisan config:clear. Mulai ulang proses lokal terkait dengan php artisan serve dan npm run dev sesuai port yang terdaftar. Pertahankan secret exchange dan Google. Pastikan mode kedua aplikasi cocok.
6. Di http://localhost:3000/login verifikasi delapan kombinasi tabel di atas dalam sesi terpisah. Uji sesi lama ditolak, logout satu perangkat, role dan profil, akun uji sementara, ganti wajib, recovery serta login ulang. Konfirmasi audit tanpa rahasia sebelum membuka akses. Jangan mengotomatisasi password Google.

### Rollback

Jika gagal, tetap tutup akses. Prioritaskan perbaikan maju. Rollback memerlukan izin baru dan inventaris registrasi, promosi, demosi, penggantian identitas, password serta recovery sejak transisi. Akun bertanda hybrid_managed ditolak oleh mode lama dalam kode ini. Jangan hapus flag, jalankan build lama yang tidak mengenalnya, mengaktifkan kembali hash historis, memulihkan tautan atau memutar ulang sesi. Akun Google baru bisa tanpa hash. Evaluasi pemulihan otoritas tiap akun termasuk setidaknya satu admin permanen yang dapat masuk. Jika tidak ada jalur aman, jangan rollback. Cabut sesi dan batalkan callback tertunda di bawah kontrol operator, selaraskan konfigurasi dan restart kedua layanan dalam jendela terbatas. Wajib autentikasi baru dan verifikasi matriks yang disetujui. Pertahankan skema maju. Untuk kerusakan data, pulihkan dump dahulu ke instance terpisah, rekonsiliasi perubahan dan singkirkan token dari pemulihan sebelum aktivasi yang disetujui.

## Phase 4.7B · Autentikasi sebelum cutover

Bagian ini menggantikan keterangan lama tentang provider, password dan penyimpanan token. [Rencana ekstensi](EXTENSION_PLAN.md) mencatat 32 aturan, prosedur recovery, aktivasi dan rollback. [API](API.md) memuat rute aktual.

### Runtime dan Google Cloud

| Variabel | Penempatan |
|---|---|
| AUTH_MODE | Wajib sama di kedua layanan. credentials, dual, google atau hybrid. Mode tidak dikenal gagal tertutup. |
| AUTH_EXCHANGE_SECRET | Hanya di server Next dan Laravel, nilai acak yang sama, minimal 32 karakter. Gunakan setidaknya 32 byte acak dari pengelola rahasia. Pisahkan dari kunci sesi, Google dan APP_KEY. |
| GOOGLE_CLIENT_ID | Client Web Google yang sama di kedua layanan dalam dual/google. |
| GOOGLE_CLIENT_SECRET | Server Next saja, dual/google. |
| NEXTAUTH_URL | Origin aplikasi eksternal tetap sesuai pendaftaran, tanpa path tambahan. |
| NEXTAUTH_SECRET | Server Next saja, acak independen minimal 32 karakter. Kode mendukung alias AUTH_SECRET jika NEXTAUTH_SECRET tidak ada. |
| LARAVEL_API_URL | URL dasar tepercaya bagi Next tanpa /api. Gunakan TLS pada koneksi lintas host. |
| APP_KEY | Kunci stabil Laravel untuk enkripsi token dan pemulihan. |

Di Google Cloud buat atau periksa OAuth client jenis Web application, audience dan akun uji yang diperbolehkan. Izinkan Gmail pribadi dan Workspace sesuai kebijakan organisasi. Daftarkan redirect URI persis sesuai origin, misalnya http://localhost:3000/api/auth/callback/google untuk lokal dan https://alegosport.id/api/auth/callback/google hanya bila origin tersebut memang digunakan. Gunakan HTTPS di luar loopback. Jangan memakai wildcard. Hanya minta openid, email dan profile. Tidak ada akses offline. Ikuti [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) dan [verifikasi ID token Google](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token).

Lokal menggunakan backend/.env dan frontend_v2/.env.local di luar Git. Contoh nama ada di .env.example root dan backend. Verifikasi konfigurasi tanpa mencetak isi rahasia. Docker harus menerima konfigurasi saat runtime, termasuk scheduler Laravel. Compose saat audit belum meneruskan semua variabel B dan memakai HTTP internal. Tinjau perlindungan transport sebelum rilis. Jangan memasukkan secret dalam NEXT_PUBLIC, Dockerfile, image, build args, file contoh atau log. Jangan mengandalkan file .env root untuk meneruskan variabel secara otomatis. Perubahan deployment memerlukan persetujuan. Setelah perubahan yang diizinkan, segarkan cache konfigurasi Laravel dan restart proses terkait.

### Batas kepercayaan

1. Browser memulai alur NextAuth 4.24.15. NextAuth menangani CSRF, state, nonce dan PKCE. Handler khusus mencatat nonce lewat koneksi antarlayanan sebelum mengembalikan redirect. Callback hanya meneruskan ID token dari pertukaran kode oleh server. Arah kembali dibatasi ke dashboard dan login internal.
2. ExchangeGuard memeriksa rahasia bersama secara konstan dan kesamaan mode serta client. Rahasia bersama adalah kredensial bearer antarlayanan. Batasi akses jaringan ke endpoint internal dan redaksi header, body serta query callback di proxy dan log. Koneksi privat saja tidak mengautentikasi pemanggil. Kompromi rahasia membutuhkan rotasi terkoordinasi dan peninjauan sesi. Rate limit login password 30 dan tiap route start/exchange 60 per menit menggunakan middleware Laravel. Tinjau agregasi alamat IP proxy sebelum rilis.
3. Laravel memverifikasi dengan firebase/php-jwt 7.3.1 dan JWKS Google pada alamat tetap tanpa redirect. Cache mengikuti max-age dikurangi Age, maksimum satu jam, dengan pembatasan fetch 30 detik. Kid asing dapat memicu pemuatan ulang. Kegagalan fetch atau kunci tidak sah menolak login. Tidak memakai tokeninfo. Verifikasi juga mencakup issuer Google, audience tunggal, azp bila ada, exp, umur iat paling lama 600 detik dan bukan masa depan, sub, email terverifikasi dan Gmail atau hd sah. Wajib sinkronisasi NTP.
4. Transaksi mengunci account_locks, memeriksa revision dan mencatat konsumsi nonce berusia kurang dari 10 menit, dengan toleransi 30 detik antara waktu mulai dan iat. Replay yang sudah berhasil ditolak. Revisi global membuat percobaan lain yang sedang berlangsung perlu diulang setelah mutasi akun apa pun. Normalisasi hanya trim dan huruf kecil. Tidak ada penggabungan alias. Sub unik peka huruf besar-kecil. Pemeriksaan akun aktif dan audit dilakukan dalam transaksi yang sama.
5. Laravel menerbitkan satu token per perangkat dan menyimpan bearer terenkripsi. Cookie JWT terenkripsi HttpOnly NextAuth hanya membawa referensi acak, metadata sesi dan identitas aplikasi. BFF melakukan satu resolusi internal tambahan sebelum request Laravel. Laravel tetap memeriksa bearer, role, status dan kepemilikan. Refresh sesi memvalidasi referensi dan tidak memundurkan batas absolut. Sign-out mengupayakan revokasi server. Jika server tidak dapat dijangkau saat logout, pencabutan jarak jauh belum terjamin hingga token dicabut atau kedaluwarsa.
6. Aktivitas meliputi auth.login, auth.google.linked termasuk penautan ulang, auth.logout, auth.revoked, account.identity, account.unlink dan account.recover. Audit perubahan menyimpan aktor dan perubahan yang relevan, tanpa salinan sub, password, token atau kode OAuth. Gunakan akses terbatas untuk log identitas.

---

## Phase 4.7A · Implementasi akun dan profil

AccountController → AccountRequest → ManageAccounts → AccountRepositoryInterface → AccountRepository. Laravel menerapkan middleware role eksplisit, cakupan target terkunci, autentikasi bearer Sanctum dan audit ActivityLogService dalam transaksi. Login mengunci user. Urutan mutasi akun dimulai dari account_locks lalu aktor dan target. Penautan profil mengunci akun serta memeriksa ulang relasi unik. [Rincian dan prosedur pemulihan](EXTENSION_PLAN.md) di bagian 3.

NextAuth Credentials tetap menyimpan bearer dalam JWT cookie terenkripsi HttpOnly. Sesi publik tidak mengembalikan bearer. BFF membaca token di server, membatasi path, ID dan bidang masukan baru, memeriksa origin serta meneruskan keputusan Laravel tanpa cache publik. Layout membaca auth/me dan memasang QueryProvider per ID dan role. Query akun juga membawa ID aktor. Mutasi tidak diulang otomatis. Setelah hasil ambigu, periksa detail atau cari email untuk registrasi, jangan simpulkan pemilik rahasia dari email. Pada 4.7B siapkan verifikasi independen Google, penyimpanan sesi server, pemetaan akun lama dan prosedur pemulihan identitas sebelum menutup Credentials.

Bagian ini menggantikan keterangan sebelumnya yang bertentangan. Lihat [rencana ekstensi](EXTENSION_PLAN.md) untuk fase lanjutan.

---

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

## Uji manual development 4.7B.1

1. Periksa client Web Google dan redirect URI persis `http://localhost:3000/api/auth/callback/google`. Untuk audience External berstatus Testing tambahkan akun uji. Pastikan akses organisasi Workspace diizinkan.
2. Gunakan akun aktif terdaftar untuk setiap role. Super Admin mendaftarkan Operator dan Super Admin uji bila diperlukan. Operator atau Super Admin dapat mendaftarkan Admin dan Employee. Gunakan profil Employee lengkap untuk akses operasional.
3. Buka http://localhost:3000/login dalam sesi privat dan pilih Google. Gunakan Gmail atau Workspace terverifikasi dengan email terdaftar. Setelah callback periksa role, indikator Google tertaut dan login terakhir melalui pengelola berwenang. Logout dan masuk lagi dengan identitas yang sama. Pastikan akun tetap sama dan waktu login diperbarui. Ulangi per role tanpa merekam URL callback, token atau detail pribadi.
4. Pertahankan dual. [Hasil lokal dan batas verifikasi](PROGRESS.md) serta [audit](SECURITY_AUDIT_4_7B_1.md) berlaku hanya untuk development.

### 4.7B.3C · Pemeriksaan ulang saat cutover

Jika sandi berubah selama persiapan, pastikan login Credentials sukses setelah rotasi terakhir. Ulangi backup dan pratinjau sebelum --apply. Verifikasi kode keluar perintah interaktif. Tanpa tautan, sesi atau callback tertunda, pengulangan bisa tidak menulis event baru. Jangan menyimpulkan aktivasi dari jumlah sesi nol. Selaraskan mode hanya setelah keberhasilan terverifikasi.
