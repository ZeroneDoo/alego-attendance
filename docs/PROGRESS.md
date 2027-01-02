# Alego — Progres Pengembangan

## 4.7B.2.3 · Pengelolaan karyawan terpadu

Super Admin mengelola Admin dan Employee lewat Employee Management. Admin hanya mengelola Employee. Operator hanya memantau teknis. Employee tidak mengelola akun. Hanya seeder instalasi yang membuat Super Admin (Credentials) dan Operator (Google). Admin dan Employee memakai Google. Target hybrid belum diaktifkan.

Ketentuan ini menggantikan alur akun dahulu, Manajemen Akun terpisah, pendaftaran dan perubahan peran istimewa, serta pemberian kata sandi sementara saat registrasi. Kata sandi sementara hanya untuk pemulihan darurat Super Admin. Aturan lain tetap berlaku. Tidak ada akun Admin atau Employee tanpa profil pada pemeriksaan agregat development. Profil Super Admin lama dipertahankan. Tidak ada migrasi, seeding development, rotasi atau perubahan mode. Kedua aplikasi tetap dual. Pemilik harus masuk dengan Credentials dan mengganti sandi terekspos melalui /password sebelum persetujuan cutover.

SQLite lulus 11 tes dengan 241 asersi. Dua tes khusus MySQL dilewati di SQLite. Audit Composer pada lockfile tidak menemukan advisory. MySQL terisolasi lulus 8 tes dengan 217 asersi termasuk konkurensi. TypeScript, ESLint terarah, 7 tes frontend dan satu build produksi lulus. Chrome dengan NextAuth, BFF, Laravel dan OIDC sintetis memverifikasi penolakan Google Super Admin, login Credentials, tambah dan edit, fokus modal, Escape, ukuran 1440/390/320, batas Admin dan penolakan Operator. Google nyata tidak diuji ulang.

4.7C wajib mencakup Dashboard, Traffic Analytics, Performance, System Health, Error & Anomalies dan Audit Trail. Gunakan Activity Log dengan daftar kolom aman seperti waktu, jenis peristiwa dan hasil. Kecualikan isi operasional, sandi, token, subjek Google mentah, foto absensi dan isi laporan. Modul baru masih tertunda.

> Catatan versi terdahulu yang bertentangan dengan kebijakan di atas sudah tidak berlaku.

## 15 Desember 2026 — Phase 2.5 Role-Based Dashboard Foundation

**Status** Implementasi dasar tersedia. Verifikasi integrasi dan build produksi masih tertunda.

### Implementasi

- Dashboard memilih halaman Super Admin, Admin atau Employee menggunakan data akun dari BFF auth/me. Role tidak dikenal dan akun tidak aktif ditolak.
- Laravel memeriksa status aktif pada RoleMiddleware dan menggunakan middleware tersebut untuk auth/me. Logout tetap dapat diakses oleh sesi terautentikasi.
- Admin dan Super Admin menggunakan komponen ringkasan yang sama. Jumlah karyawan berasal dari metadata total untuk role employee. Jumlah divisi memakai total tanpa filter. Keduanya mencakup semua status. Belum ada endpoint agregasi baru.
- Employee melihat nama, kode karyawan, divisi dan jabatan dari profil sendiri. Tidak ada request daftar administratif dari komponen dashboard Employee.
- Sidebar menampilkan Dashboard dan, untuk kedua role administratif, Data Master. Profil topbar memakai identitas akun. Pencarian global, pesan dan notifikasi dinonaktifkan sampai tersedia. Logout berada di menu akun.
- Layout memeriksa akses tampilan per path. Cache fitur dipisahkan berdasarkan ID akun dan role. Logout membersihkan cache autentikasi.
- Halaman Attendance lokal masih merender tampilan Admin. Akses tampilan tersebut dibatasi ke role administratif. Integrasi absensi personal dan menu Absensi menunggu fase Attendance.
- Grafik, statistik absensi, target dan aktivitas contoh tidak dirender pada dashboard aktif. Komponen lama tetap tersedia.

### Pemeriksaan

- Sembilan referensi di docs/design/references dan panduan visual DESIGN_SYSTEM.md ditinjau dengan antislop 4.1.1.
- Chrome headless merender komponen secara terisolasi dengan data uji pada 1440 dan 390 piksel. Tampilan awal dibandingkan dengan tiga role. Panel, warna, gradasi dan tata letak responsif dipertahankan. Ukuran teks profil disesuaikan setelah pemeriksaan pembungkusan nama divisi.
- 23 pemeriksaan render sementara lulus dengan hook simulasi, meliputi pemilihan role, akses halaman, role asing, loading, gagal, total nol dan data tidak tersedia.
- ESLint area dashboard dan layout yang diperiksa, php -l untuk kedua berkas Laravel, pemeriksaan route autentikasi dan git diff --check lulus.
- TypeScript proyek masih gagal dengan 12 diagnostik pada handler BFF catch-all kosong serta salinan komponen dan hook Division dalam Attendance. Tidak ada diagnostik pada kode Phase 2.5 yang diubah.

### Verifikasi tersisa

- Uji sesi NextAuth dan Sanctum nyata untuk setiap role, status nonaktif, pergantian akun, logout, pembatasan akses API serta kesesuaian total pagination.
- Uji interaksi browser penuh termasuk navigasi keyboard, drawer, modal, mutasi dan invalidasi cache. Pemeriksaan visual terisolasi belum mencakup alur tersebut.
- Selesaikan kendala TypeScript dan jalankan build produksi. Tetapkan cakupan metrik tambahan sebelum menghubungkan modul lanjutan.

## 15 Desember 2026 — Phase 2.5.1 Foundation Stabilization

Catatan ini memperbarui status Phase 2.5 di atas. Foundation telah diuji dengan build produksi Next.js dan Laravel lokal dalam lingkungan pengujian SQLite. Phase 2.5 belum ditandai COMPLETED.

### Perubahan

- Menghapus handler catch-all BFF kosong dan 11 salinan Division yang tidak dipakai Attendance. Handler eksplisit tetap digunakan. UI Admin, Employee, modal detail dan tipe Attendance dipertahankan.
- Menyelaraskan pembacaan profil Attendance dengan User::employee(). Memperbaiki dependensi kalender. Check-in dan check-out tidak diuji.
- Sidebar dan layout memakai lib/navigation.ts. Dashboard tersedia untuk tiga role, Employee dan Division untuk kedua role administratif. Fitur berizin yang belum siap ditandai nonaktif. URL langsung menampilkan status pengembangan atau penolakan sesuai izin. Tampilan Attendance contoh yang sebelumnya dapat dibuka Admin tidak lagi tersedia di navigasi aktif.
- Total karyawan memakai role employee untuk semua status. Total divisi mencakup semua status. Tidak ada statistik baru.

### Hasil verifikasi

- TypeScript 12 menjadi 0 diagnostik. Lint penuh tanpa error atau warning. Production build sukses (19 halaman statis). Pemeriksaan sintaks tiga berkas PHP dan git diff --check lulus.
- Dua tes contoh bawaan Laravel lulus. Terpisah dari tes tersebut, Chrome headless menjalankan login, sesi, profil BFF dan logout untuk super_admin, admin dan employee melalui NextAuth dan Laravel dengan SQLite sementara.
- Pengalihan tamu ke login, BFF tamu 401, BFF tanpa handler 404, pembatasan BFF dan Laravel untuk Employee 403, login akun nonaktif 401, serta /auth/me setelah penonaktifan 403 terverifikasi. URL langsung Settings diuji untuk kedua role administratif, Employees untuk Employee dan Attendance untuk ketiga role.
- Detail absensi personal mengembalikan 200 untuk pemilik dan 404 untuk data karyawan lain. Data uji memuat empat profil termasuk dua administratif. Kartu menunjukkan dua karyawan dan tiga divisi, termasuk data nonaktif, dengan ukuran halaman satu. Tautan kedua daftar tersedia pada dashboard administratif.
- Empat tes render terisolasi untuk loading, error dengan tombol coba lagi, total nol dan metadata tidak tersedia lulus. Pengujian sementara tidak ditambahkan sebagai suite permanen.
- Review antislop 4.1.1 dan perbandingan enam screenshot dashboard dengan referensi serta baseline Phase 2.5 pada 1440 dan 390 piksel. Tidak ditemukan overflow horizontal. Gradasi, shell dan tata letak responsif dipertahankan.

### Batas verifikasi

Belum ada pengujian MySQL 8, seluruh interaksi keyboard dan drawer, invalidasi setelah mutasi master data, atau pengujian alur absensi penuh. Phase 3 belum dimulai.

## 15 Desember 2026 — Phase 2.5.1 Runtime Integration Fix

- Saat diperiksa, Next.js aktif di port 3000 sementara Laravel di port 8000 menolak koneksi. Tidak ada exception Laravel baru yang dapat dikorelasikan dengan permintaan awal pengguna. Pada reproduksi dengan sesi sah, menghentikan Laravel uji menghasilkan fetch failed (ECONNREFUSED) yang semula dipetakan ke 500 oleh BFF. Server lokal diaktifkan kembali. Tanpa sesi, Laravel dan BFF masing-masing merespons 401.
- HTTP client server kini memetakan kegagalan koneksi ke 502 dan menyaring detail error server. Status HTTP error dari Laravel tetap diteruskan. Handler profil menolak respons sukses tanpa identitas dan mencegah caching profil. Logging login yang memuat data pribadi dihapus.
- Peringatan dropped segment direproduksi di Next.js dev meskipun profil merespons 200. Selama query pending, layout sebelumnya mengganti seluruh segmen dengan teks pemuatan. AccountContent kini menahan isi halaman sampai layout menyetujui akses dan menyediakan CurrentUser. Halaman baru di grup admin harus memakai penjagaan yang sama sebelum merender data privat. Login menuju /dashboard langsung. Validasi instant navigation tetap aktif. Uji dev atas dashboard, employees, divisions dan attendance tidak lagi menghasilkan peringatan tersebut.
- Satu konsumen useMe, retry lokal false. Satu request profil per akses langsung dan per refresh untuk setiap role pada build produksi. Tidak ditemukan loop. Pemicu dua request awal tidak dapat dipastikan. Kebijakan refetch saat fokus tetap aktif.
- Chrome headless dengan Next.js produksi, Laravel dan SQLite sementara lulus untuk login, session, profil, dashboard, sidebar, refresh, akses URL langsung, logout tiga role, pembatasan akses, akun nonaktif dan pemulihan setelah token Sanctum dicabut. Pemeriksaan lebar 390 dan 1440 piksel lulus. Akun dan sesi pribadi pengguna tidak dipakai.
- TypeScript, ESLint, build produksi, git diff --check dan dua tes contoh Laravel lulus. Tes regresi permanen dijalankan dari frontend_v2 setelah build dengan `node --test tests/profile-runtime.test.mjs`. NextAuth dan BFF nyata diuji terhadap upstream simulasi untuk 200, 401, 403, 500, 503 dan koneksi terputus (502).

Integrasi dengan MySQL 8 dan sesi asli yang mengalami insiden belum diverifikasi. Phase 3.1 belum dimulai.

## 15 Desember 2026 — Phase 3.1 Attendance Backend Foundation

**Status** Implementasi backend dan validasi terisolasi selesai. Integrasi BFF dan UI belum dimulai.

- Sepuluh route Laravel terverifikasi untuk check-in/out, riwayat dan detail personal, hari ini, kalender, list dan detail admin, monitoring beserta ringkasan, dan pengambilan foto terotorisasi. Lihat [API.md](API.md).
- Populasi monitoring memakai role employee aktif secara default sesuai keputusan developer. Gunakan account_status=all untuk riwayat termasuk akun Employee nonaktif. Perhitungan tidak menyertakan profil administratif. Tidak ada klasifikasi disiplin atau data kehadiran buatan.
- Watermark permanen memakai GD dan FreeType. Lokasi berupa koordinat GPS. File baru disimpan privat. Referensi file lama dipertahankan. Direktori public Attendance lokal tidak berisi file saat diperiksa. Periksa paparan URL lama pada deployment lain.
- Skema aplikasi tidak berubah. FK dan unique gabungan baseline sudah cukup. Untuk kompatibilitas, kode tetap menulis checked_in dan completed. Kata checked_out pada usulan DATABASE.md belum menjadi nilai baru di database.
- Pengujian permanen berada di tests/Feature/AttendanceTest.php dengan proses pendamping tests/Support/attendance-worker.php. Dua tes contoh Laravel dan sebelas tes fitur termasuk regresi login, profil, logout, pembacaan Employee/Division, pembatasan role, ownership, kalender, monitoring, file serta rollback.
- SQLite in-memory melalui PHP CLI dengan pdo_sqlite aktif menghasilkan 12 lulus, 1 dilewati khusus konkurensi MySQL, 190 assertion. Instance MySQL 8.0.30 khusus pengujian menghasilkan 13 lulus, 249 assertion. Dua proses HTTP kernel dengan token Sanctum sendiri disinkronkan tepat sebelum insert dan sebelum pembacaan terkunci. Hasil check-in 201/422, check-out 200/422, satu record final, satu foto tiap tindakan dan dua log. Kegagalan audit juga diuji untuk rollback dan pembersihan file.
- PHP syntax dan Laravel Pint lulus untuk 18 file. Route list menunjukkan 10 route Attendance. Git diff check lulus. Tidak ada migrasi, seeding atau pengujian terhadap database aplikasi.
- Untuk menjalankan ulang dari backend gunakan `php -d extension=pdo_sqlite vendor/bin/phpunit` jika driver SQLite belum aktif. Untuk uji dua proses diperlukan instance khusus MySQL 8 loopback port 19361, database kosong dengan nama alego_attendance_test_ diikuti 12 digit heksadesimal kecil, APP_ENV=testing, ALEGO_TEST_MYSQL=1 serta konfigurasi DB_* uji diwariskan ke proses anak. Jangan gunakan database aplikasi. Tes menjalankan migrate tanpa fresh dan memakai disk storage palsu.
- Keterbatasan yang tersisa meliputi verifikasi font dan kapasitas upload deployment, geocoding, retensi, aturan hari kerja/libur, shift lintas tanggal dan koreksi administratif. Accuracy divalidasi tanpa persistensi. Tidak ada fitur kamera, GPS browser, dashboard atau aktivasi menu pada Phase 3.1.

## Phase 3.2 — Attendance BFF & Frontend Data Integration (15 Desember 2026)

- Sepuluh handler BFF eksplisit, kontrak TypeScript, service, repository, query keys dan sembilan hook tersedia. Kontrak tercatat di API.md dan ARCHITECTURE.md. Tipe preview dipisahkan tanpa mengubah tampilan atau mengaktifkan navigasi.
- Typegen, TypeScript tanpa emit, ESLint, build produksi (26/26) dan git diff --check berhasil. Node test lulus 3/3 melalui `node --test --test-timeout=45000 tests/*.test.mjs` dari frontend_v2 setelah build. Dua tes menguji key dan invalidasi. Satu tes memakai NextAuth dan server Laravel simulasi untuk BFF profil, master data, filter, unggahan, origin asing, error dan foto. Node memberi peringatan MODULE_TYPELESS_PACKAGE_JSON saat mengimpor TypeScript.
- Uji lokal terpisah melalui Chrome, Next.js produksi, NextAuth dan Laravel nyata memakai SQLite sementara, dua Employee, Admin, Super Admin serta penyimpanan uji. Check-in awal ditolak 403. Setelah validasi origin memakai NEXTAUTH_URL, pengujian ulang berhasil untuk tamu, login, sesi, profil, logout, pembatasan role dan kepemilikan, seluruh route Attendance, duplikasi, ringkasan lintas halaman, dua foto privat, total serta tautan dashboard. Gunakan origin publik yang benar pada NEXTAUTH_URL.
- Uji browser mengirim PNG sintetis dan koordinat nol langsung ke BFF. Belum menguji hook melalui UI, perangkat kamera/GPS, deployment atau MySQL pada fase ini. Tidak ada perubahan backend. Keputusan bisnis Phase 3.1 yang masih terbuka tetap berlaku. Phase 3.3 belum dimulai.

## Phase 3.3 — Employee Attendance UI (15 Desember 2026)

- Halaman /attendance dan menu Absensi aktif untuk Employee. Admin dan Super Admin masih melihat fitur dalam pengembangan. Preview Admin dipertahankan. Tidak ada perubahan backend, skema atau endpoint.
- Absensi Saya menggunakan tanggal server dan waktu WIB. Respons kosong eksplisit membuka check-in, checked_in membuka check-out dan completed menutup kedua aksi. Status gagal dimuat tidak membuka aksi. Riwayat personal berpaginasi dan kalender membuka detail personal dengan waktu, alamat atau koordinat dan foto privat melalui BFF tanpa optimasi gambar.
- Kalender mulai Senin. Total hadir menghitung catatan dengan check-in pada seluruh respons kalender bulan terpilih. Selesai dan belum check-out merupakan bagian dari total tersebut. Tanggal mendatang dan tanggal tanpa catatan tidak membuka tindakan. Tidak ada klasifikasi libur atau pelanggaran.
- Dialog bersama membuka kamera depan tanpa audio dan meminta lokasi baru setelah klik. Canvas menghasilkan JPEG proporsional, sisi terpanjang maksimal 1600 px, batas 5 MiB. Pengguna dapat mengambil ulang foto dan mencoba lagi jika lokasi gagal. Batas pencarian lokasi 15 detik, koordinat nol valid, tanpa batas akurasi. Browser memerlukan HTTPS atau origin lokal tepercaya dan izin pengguna. Kamera dihentikan dan URL pratinjau dilepas saat tidak dipakai.
- Konfirmasi memeriksa ulang tanggal dan status. Mutasi tidak diantrikan untuk dikirim saat kembali online dan tidak diulang otomatis. Kegagalan ambigu memicu pemuatan ulang cache Attendance pengguna sebelum percobaan berikutnya. Respons 401 menawarkan login ulang, 403 memblokir tindakan, validasi ditampilkan dari respons API.
- Typegen, TypeScript, ESLint, build produksi (26/26), git diff --check dan 9/9 tes Node lulus. Enam tes baru mencakup status, kalender, ringkasan, validasi lokasi, penanganan kamera dengan track simulasi dan akses halaman. Peringatan Node MODULE_TYPELESS_PACKAGE_JSON masih muncul.
- Chrome headless dengan build produksi, NextAuth dan Laravel nyata, SQLite dan storage sementara. Lulus untuk login, menu, check-in, ambil ulang, check-out, kalender, riwayat, dua foto privat, persistensi setelah reload, logout, pembatasan role, tautan dan total dashboard administrator. Simulasi mencakup kamera virtual, GPS nol, izin ditolak, timeout, pemulihan GPS, stream terlambat, koneksi gagal, klik ganda dan refresh. Fokus dialog dan Escape diuji. Screenshot 1440, 390 dan 320 px ditinjau tanpa overflow horizontal.
- Belum diverifikasi pada kamera/GPS fisik, Safari iOS, Chrome Android, jaringan deployment HTTPS atau pembaca layar. Uji orientasi, izin, akurasi, pemulihan jaringan dan pelepasan kamera pada perangkat nyata sebelum rilis. Phase 3.4 belum dimulai.

## Phase 3.4 — Monitoring Absensi Administratif (15 Desember 2026)

- Admin dan Super Admin dapat membuka Absensi Karyawan di /attendance. Employee tetap memakai Absensi Saya. Data preview administratif dan attendance-preview.type.ts dihapus setelah pemeriksaan penggunaan. AttendanceDetailModal digunakan bersama dengan query personal atau administratif sesuai peran. Foto privat hanya dimuat ketika detail dibuka, tanpa optimasi gambar. Durasi adalah selisih waktu absensi.
- Matriks berisi tujuh hari mulai Senin berdasarkan tanggal server WIB. Klik header hari atau pilih tanggal untuk membaca summary hari tersebut. Navigasi mingguan mempertahankan hari pilihan. Total karyawan dihitung dari checked_in + no_check_in untuk seluruh populasi terfilter. Checked_out termasuk dalam checked_in. Karyawan tanpa catatan tetap tampil dan tanggal mendatang diberi label terpisah.
- Filter memakai divisi, akun aktif (default) atau semua status, dan pencarian berpaginasi master Employee khusus role employee. Hanya employee_id pilihan dikirim ke monitoring. Pagination mengikuti employees dengan ukuran 10, 25 atau 50. Pergantian minggu atau filter mengembalikan halaman pertama. Pergantian divisi atau status juga menghapus pilihan karyawan.
- TypeScript, ESLint, build produksi 26/26, git diff --check dan tes Node 14/14 lulus. Lima tes baru memeriksa batas minggu, total, sel kosong, pagination, filter dan pencarian. Tes navigasi diperbarui. Peringatan Node MODULE_TYPELESS_PACKAGE_JSON masih ada.
- Chrome headless, NextAuth, BFF dan Laravel nyata memakai SQLite dan foto sementara. Kedua role administratif menunjukkan 12 Employee aktif, 2 check-in, 1 check-out dan 10 belum check-in pada kedua halaman. Halaman kedua memuat 2 baris. Filter semua status mencakup 13 Employee. Pencarian, divisi, hasil kosong, minggu sebelumnya, kembali ke minggu ini, detail, durasi dan kedua foto lulus. Simulasi HTTP 422 menampilkan error dan berhasil dipulihkan. Uji awal dengan jeda tetap 400 ms membaca data terlalu dini. Uji ulang menunggu hasil aktual.
- Regresi login, sesi, logout, dashboard administratif, penolakan login Laravel akun nonaktif, pembatasan peran, check-in/out Employee dengan kamera virtual dan GPS simulasi, kalender, riwayat dan foto lulus. Screenshot 1440, 390 dan 320 px ditinjau. Matriks memiliki area gulir horizontal dan kolom identitas tetap. Tidak ditemukan overflow horizontal halaman. Fokus dialog dan Escape diuji.
- Belum diuji pada perangkat fisik, pembaca layar, MySQL atau deployment produksi dalam fase ini. Tidak ada perubahan backend, skema, aturan kerja, koreksi absensi atau fitur ekspor. Phase 3.5 belum dimulai.

## Phase 3.5 — Dashboard Attendance Integration (15 Desember 2026)

- Admin dan Super Admin melihat total Master Data semua status, ringkasan hari ini untuk Employee aktif dan grafik jumlah check-in harian dari Senin hingga Minggu. Distribusi membagi populasi menjadi sudah check-out, menunggu check-out dan belum check-in. Grafik memakai angka nol untuk hari tanpa check-in dan tanda pisah untuk tanggal mendatang. Cakupan memakai akun aktif saat ini. Tautan membuka monitoring.
- Employee melihat status dan waktu WIB hari ini, ringkasan bulan server dari kalender lengkap, serta tiga catatan terakhir. Check-in, check-out dan lihat absensi menuju halaman personal. Dashboard tidak meminta izin perangkat atau foto. Cache dan invalidasi memakai query Attendance per pengguna. Pemicu pergantian tanggal WIB meminta ulang data server tanpa polling.
- TypeScript, ESLint, produksi 26/26, git diff --check dan tes Node 18/18 lulus. Empat tes baru mencakup populasi dan distribusi, tren dan batas tanggal WIB, tindakan personal dan ringkasan bulanan, serta penggunaan ulang dan invalidasi cache.
- Chrome headless, Next.js produksi, NextAuth dan Laravel dengan SQLite, akun serta storage sementara. Network Resource Timing mencatat 2 permintaan monitoring per dashboard administratif dengan per_page=1 (2.445 dan 3.003 byte setelah dekode). Dashboard Employee memuat 3 permintaan personal unik. Tidak ditemukan duplikasi identik atau permintaan Attendance lintas role selama pemuatan awal.
- Kedua dashboard administratif menampilkan 13 Employee semua status, 3 divisi, 12 Employee aktif, 2 check-in, 1 check-out, 1 menunggu check-out dan 10 belum check-in. Navigasi ke matriks, tautan Master Data, sesi, logout, penolakan lintas role dan tamu, serta penolakan login akun nonaktif di Laravel berhasil. Employee tanpa catatan berhasil check-in lalu check-out di halaman Absensi dengan kamera virtual dan GPS simulasi. Status dan kalender bulanan di dashboard berubah setelah tiap tindakan. Simulasi respons tertunda, HTTP 422, retry dan populasi kosong berhasil dengan Master Data tetap tersedia.
- Screenshot pada 1440, 390 dan 320 px tidak menunjukkan overflow horizontal halaman. Belum ada uji fisik, pembaca layar, deployment HTTPS, MySQL atau uji browser melintasi tengah malam pada fase ini. Tidak ada perubahan backend, kontrak API atau aturan bisnis. Phase 3.6 belum dimulai.

## Phase 3.6A — Automated Attendance QA & Stabilization (16 Desember 2026)

- QA lokal dan pemulihan checkpoint selesai. [Matriks, register cacat, perintah dan checklist perangkat](qa/ATTENDANCE_QA.md).
- ATT-01 diperbaiki dengan hook pergantian hari WIB bersama untuk dashboard dan kedua halaman Absensi. ATT-02 diperbaiki dengan pemulihan fokus saat dialog ditutup. Tes tanggal, CRUD, otorisasi, upload dan konkurensi diperluas. Tidak ada perubahan skema atau kontrak API.
- Final setelah perbaikan. PHPUnit MySQL 8.0.30 16/16, 367 assertion. SQLite 15 lulus, 1 tes konkurensi khusus MySQL dilewati, 245 assertion. Node 19/19. TypeScript, ESLint dan build 26/26 lulus. Chrome, NextAuth, BFF, Laravel, MySQL dan storage privat terisolasi meluluskan 245 pemeriksaan dalam tiga suite. Kamera, GPS, gangguan jaringan dan pergantian hari disimulasikan. Layanan QA sudah berhenti.
- DATA-01 masih terbuka. Avatar terakhir tersisa setelah penghapusan akun pada disk uji. Perlu keputusan retensi. Peringatan Node MODULE_TYPELESS_PACKAGE_JSON tetap dicatat. Perangkat fisik, pembaca layar, HTTPS staging, tengah malam nyata dan produksi belum diverifikasi. Belum siap rilis. Phase 3.6B dan Phase 4 belum dimulai.

## Phase 3.6B.1 — Secure Physical Device Test Environment (16 Desember 2026)

- Launcher dan [panduan HTTPS QA](qa/ATTENDANCE_QA.md#phase-36b1--lingkungan-https-privat) tersedia di docs/qa/device. Menggunakan build Next.js existing, proxy Node TLS, NextAuth, Laravel, MySQL 8.0.30 baru dan storage privat per sesi. Tanpa perubahan aplikasi, database operasional, firewall, profil jaringan atau trust sistem.
- PASSED dari laptop. Probe Node TLS 15/15 pada loopback dan 15/15 pada origin LAN https://192.168.18.7:8443 dengan SAN IP terverifikasi dan akses sumber laptop saja. Cookie aman, login/logout, BFF, batas multipart, foto privat dan pencabutan token lulus. Empat listener QA sudah berhenti. Kunci TLS server sudah dibersihkan.
- Pemilik menyetujui LAN terbatas satu IP ponsel dan pembuatan sertifikat saja. Belum ada pemasangan CA. IP ponsel, trust browser dan keterjangkauan antarklien belum diverifikasi. Tidak ada uji kamera, lokasi atau secure context pada perangkat aktual. Tahap berikutnya memerlukan IP ponsel dan keputusan trust. Phase 3.6B.2 dan Phase 4 belum dimulai.

## Keputusan pemilik sebelum Phase 4.1 · 16 Desember 2026

Attendance automated QA **COMPLETED**. Phase 3.6B.2 dan Phase 3.6B.3 **DEFERRED**. Attendance production readiness **NOT VERIFIED**. Pemeriksaan HTTPS laptop lulus, penerima diagnostik terakhir berhenti tanpa mencatat koneksi ponsel. Tooling HTTPS dipertahankan.

Backlog rilis mencakup kamera dan GPS fisik, Chrome Android, Safari iOS, pergantian tengah malam nyata, pembaca layar, HTTPS produksi, sleep/resume perangkat, keputusan retensi avatar DATA-01 serta peringatan Node.js TOOL-01 yang tidak memblokir. Pengujian yang ditunda belum lulus verifikasi.

## Phase 4.1 — Work Schedule Backend Foundation

Checkpoint 1 · Migrasi work_schedules, model WorkSchedule dan seeder khusus tersedia. Pemeriksaan sebelum perubahan pada 19 tabel hasil migrasi MySQL QA tidak menemukan konfigurasi ekuivalen. PK dan CHECK membatasi ID ke 1. Default berasal dari kolom tabel. Belum ada migrasi operasional. Berikutnya repository, use case, validasi, otorisasi dan audit.

Checkpoint 2 · GET dan PUT /api/work-schedule terhubung ke Sanctum, RoleMiddleware, Form Request, controller, use case dan repository. PUT mengunci baris dan mencatat work_schedule.updated dalam transaksi. Penanganan error khusus path jadwal menjaga respons tamu JSON. Berikutnya tes permanen SQLite/MySQL dan regresi Attendance.

Checkpoint 3 · Delapan tes permanen WorkScheduleTest ditambahkan. Run pertama SQLite menemukan input array memicu 500 pada pembanding waktu Laravel. Perbandingan kini menunggu dua nilai HH:mm valid. Berikutnya verifikasi ulang suite SQLite, MySQL QA, route, sintaks, format dan diff.

Checkpoint 4 · PASSED pada QA terisolasi. PHPUnit SQLite 23 lulus, 359 assertion, 1 tes konkurensi Attendance khusus MySQL dilewati. MySQL 8.0.30 24 lulus, 529 assertion. Delapan tes jadwal mencakup singleton, akses, validasi, persistensi, rollback audit dan absensi di luar jam. Regresi autentikasi, Employee, Division dan Attendance lulus. PHP lint dan Pint lulus untuk 13 berkas, dua route terverifikasi, git diff --check lulus. Instance QA dihentikan. NOT TESTED untuk PUT jadwal paralel, frontend dan produksi. Migrasi operasional menunggu persetujuan. Berikutnya Phase 4.2 setelah instruksi terpisah.

## Phase 4.2 — Work Schedule, Skeleton dan Alego

Checkpoint 1 · Aset icon.png tersedia. Primitive Skeleton dan shell akun netral ditambahkan. Settings awal masih placeholder. Berikutnya integrasi jadwal dan loading fitur.

Checkpoint 2 · GET/PUT BFF, data layer dan formulir jadwal khusus Super Admin tersedia. Loading akun, dashboard, master data, absensi dan jadwal memakai Skeleton. Berikutnya validasi build dan Chrome terisolasi.

Checkpoint 3 · Chrome QA menemukan redirect logo saat login dan angka nol sementara pada master data. Proxy kini melewatkan path ikon persis, dan total menunggu data. Berikutnya uji ulang layout, transisi dan izin.

Backlog · Warna semantik dan ikon pada kartu ringkasan absensi. Pengajuan izin/cuti oleh karyawan, pemberitahuan dan monitoring Admin serta integrasi kalender dan ringkasan. Persetujuan, hak akses, kategori, lampiran dan pengecualian Daily Report masih terbuka. Keduanya belum diimplementasikan.

Checkpoint 4 · Chrome dengan intersepsi jaringan mengonfirmasi transisi skeleton, otorisasi, perubahan jam, respons gagal dan pemulihan. Perbaikan tinjauan visual mencakup latar putih pemisah panel dan dimensi filter. Berikutnya verifikasi refetch dan hasil akhir.

Checkpoint 5 · Phase 4.2 lulus QA terisolasi. Build produksi Next.js, TypeScript, ESLint, 21 tes frontend dan git diff --check lulus. Tes runtime permanen membutuhkan build terlebih dahulu. Chrome headless dengan NextAuth, Laravel dan SQLite sementara lulus 131 pemeriksaan, 39 tangkapan layar pada lebar 1440, 390 dan 320 px. Intersepsi jaringan CDP hanya untuk QA. Verifikasi mencakup tiga role, akun berganti, GET/PUT jadwal, larangan PUT dan akses Settings, penyimpanan, validasi, refetch akun, error sintetis dan retry, keadaan kosong, reduced motion, ikon publik, favicon dan sidebar. Aset public/imgs/icon.png milik proyek tetap asli dan perlu disertakan saat distribusi. Belum diuji pada perangkat fisik atau pembaca layar. Tidak ada migrasi operasional atau dependency baru.

Berikutnya Phase 4.3 setelah arahan terpisah. Pastikan keputusan waktu efektif perubahan, presisi tenggat, riwayat dan laporan yang sudah dikirim sebelum menerapkan kebijakan deadline.

## Mini patch Attendance · reverse geocoding

Alamat opsional Nominatim sebelum transaksi, cache dan pembatasan global, GPS tetap disimpan. Watermark dan detail bersama menggunakan fallback koordinat. SQLite Attendance 16 lulus, 272 assertion, 1 konkurensi MySQL dilewati. Provider dimock. TypeScript, ESLint modal dan git diff --check lulus. URL provider belum diaktifkan. Regresi menyeluruh ditunda ke Phase 4.8.

## Phase 4.3 — Daily Report dan catatan

A · Skema MySQL QA 8.0.30 masih unik per user/tanggal/type. FK marketing_post_analyses ke laporan memakai CASCADE. Belum ada snapshot atau catatan. Strategi aditif mempertahankan relasi lama dan menolak migrasi sebelum DDL jika ada laporan lama. Berikutnya snapshot dan API pribadi.

B · Snapshot per tanggal WIB pada migrasi, scheduler tengah malam, check-in dan perubahan jadwal. API pribadi ditambahkan, termasuk metadata saat pengiriman dan validasi sebelum batas. Berikutnya tes monitoring, catatan, rollback dan konkurensi.

C · Monitoring per halaman, ringkasan seluruh populasi terfilter, catatan dan tes permanen tersedia. Berikutnya verifikasi SQLite dan MySQL QA, termasuk proses independen.

D · Phase 4.3 lulus QA terisolasi. SQLite 33 lulus, 528 assertion, dua konkurensi khusus MySQL dilewati. MySQL 8.0.30 35 lulus, 777 assertion, termasuk submit paralel 201/422 dan penolakan setelah pemendekan jadwal oleh transaksi lain. Uji awal berbagi log fixture jadwal, diperbaiki sebelum suite akhir. Regresi Attendance, geocoding mock, jadwal, autentikasi dan master data lulus. Lint PHP dan Pint 21 berkas, 13 route, jadwal 00:00 WIB, pengaman migrasi legacy sintetis dan diff terverifikasi. Kontrak laporan dan catatan ada di API.md.

Belum ada migrasi operasional. Wajib periksa data lama dan aktifkan Laravel Scheduler saat deployment. Frontend belum diuji atau dibuat untuk laporan. Berikutnya Phase 4.4–4.5 setelah instruksi terpisah.

## Phase 4.4–4.5 · Laporan harian Employee

A · 13 operasi BFF eksplisit, kontrak TypeScript, service dan repository tersedia. Berikutnya hook per akun, pemutakhiran eligibility dan navigasi.

B · Hook terpisah per akun dan role, refresh setelah absensi, tenggat dan navigasi Employee /daily-reports tersedia. Berikutnya halaman, riwayat, detail, catatan dan Skeleton.

C · Halaman Employee, formulir, filter riwayat, detail, catatan hanya baca dan Skeleton tersedia. Dialog native dibagikan dengan Attendance. Berikutnya tes permanen, validasi statis, build dan QA terisolasi.

D · Phase 4.4–4.5 lulus QA terisolasi. TypeScript, ESLint, build produksi, git diff --check dan 25 tes permanen frontend lulus. Chrome headless dengan NextAuth, BFF, Laravel, MySQL 8.0.30, media simulasi dan jam aplikasi terkontrol lulus 69 pemeriksaan. Sepuluh tangkapan layar mencakup 1440, 390 dan 320 px. Terverifikasi pengiriman/edit setelah absensi, klik ganda, kunci tepat waktu, perubahan jadwal, pergantian hari, draf, rekonsiliasi POST/PUT, riwayat, catatan admin, Escape dan pemulihan fokus, logout serta isolasi tiga role. Tes awal diperbaiki pada jam fixture, cache catatan dan intersepsi fetch setelah reload.

Berikutnya Phase 4.6–4.7 setelah instruksi terpisah, mulai dari monitoring admin memakai BFF dan hook yang tersedia. Migrasi operasional, deployment scheduler, QA Attendance fisik, aktivasi geocoding, DATA-01, TOOL-01, peningkatan kartu absensi dan izin/cuti tetap tertunda. Regresi lintas modul menyeluruh dijadwalkan Phase 4.8.

## Diagnosis runtime Daily Report · 16 Desember 2026

MySQL development absensi-alego (3306) masih pending migrasi Phase 4.1 dan 4.3. Laravel mencatat 1054 pada daily_reports.employee_id dan 1146 pada work_schedules. daily_reports dan marketing_post_analyses masing-masing 0 baris. Berikutnya persetujuan backup dan migrasi, lalu uji kedua GET dengan sesi Employee.

Perbaikan development disetujui. Backup lokal terverifikasi 19 tabel. Hanya migrasi create_work_schedules_table dan add_employee_daily_reports diterapkan, batch 2 Ran. Jadwal dan snapshot masing-masing 1 baris. Pembacaan today dan riwayat halaman 1 ukuran 10 berhasil pada dua profil aktif dalam transaksi read-only. Pemilik proyek mengonfirmasi halaman Employee pada development berhasil memuat status hari ini dan riwayat melalui BFF. Hotfix selesai tanpa perubahan kode aplikasi. Scheduler belum diubah.

## Phase 4.6–4.7 · Monitoring dan dashboard

A · Navigasi tiga role, filter berpaginasi, ringkasan populasi dan refresh WIB tersedia. Berikutnya detail admin dan mutasi catatan pemilik.

B · Detail bersama dan editor catatan khusus admin, verifikasi penulis, konfirmasi hapus serta pembacaan ulang setelah respons ambigu. Berikutnya integrasi dashboard tiga role.

C · Dashboard manajemen memakai monitoring per_page=1, dashboard Employee memakai today. Berikutnya tes permanen, Chrome MySQL QA, tinjauan visual dan dokumentasi.

D · TypeScript, ESLint, build produksi dan 29/29 tes frontend lulus. Chrome dengan Next.js produksi, NextAuth, BFF, Laravel dan MySQL 8.0.30 terisolasi lulus 93/93 setelah skrip menunggu hasil paginasi dan memilih tombol riwayat berdasarkan struktur aktual. Akun sintetis dan waktu aplikasi simulasi. Filter, populasi kosong, sejarah tanpa snapshot, tiga dashboard, edit laporan Employee, CRUD catatan sendiri, 403 lintas penulis, respons POST hilang, baca saja setelah ganti akun, Escape dan fokus teruji. Tinjauan visual 1440/390/320 px tanpa luapan halaman. Belum menguji pembaca layar atau pergantian hari nyata.

Berikutnya setelah persetujuan, regresi lintas modul Phase 4.8. Audit data lama dan persetujuan migrasi operasional, deployment Scheduler, QA perangkat fisik, evaluasi dan QA live geocoder, kartu absensi, izin/cuti, DATA-01 dan TOOL-01 tetap tertunda.

## Penyelarasan UI sebelum 4.8

A · Modal detail absensi dan laporan memakai header ikon, kelompok informasi dan footer. Berikutnya dashboard.

B · Dashboard manajemen memakai ringkasan, grafik dan tabel terbatas lima baris tanpa tombol pantau. Dashboard pribadi tetap terpisah. Berikutnya halaman absensi.

C · Ringkasan absensi bersama, ikon semantik, filter, matriks dan kalender diselaraskan. Berikutnya halaman laporan harian.

D · Ringkasan laporan, filter, tabel, formulir dan riwayat diselaraskan. Berikutnya validasi terfokus.

Validasi A–D · TypeScript dan ESLint terfokus lulus, 29/29 tes frontend lulus, git diff --check bersih. Verifikasi visual browser, build produksi dan regresi runtime ditunda ke 4.8.

## Phase 5.1B–5.5 · Docker dan persiapan VPS

- Compose menjalankan Next.js standalone, Nginx internal, PHP-FPM, MySQL dan scheduler snapshot harian. Lihat [panduan deployment](../DEPLOYMENT.md) untuk konfigurasi, migrasi manual, akun pertama dan backup.
- Validasi lokal lulus pada volume baru. Kedua image berhasil dibangun, migrasi MySQL selesai, konfigurasi Nginx valid, TypeScript dan ESLint terfokus lulus. Uji HTTP mencakup login, profil, avatar sintetis, unggahan check-in dan check-out serta akses foto lintas akun.
- Setelah container aplikasi dibuat ulang, foto tetap tersedia. Simulasi header HTTPS menguji nama cookie aman dan pencabutan token melalui logout. DNS, TLS asli, kamera browser, eksekusi scheduler tengah malam dan pemulihan backup masih perlu diverifikasi.

## 17 Desember 2026 · UI-R1 · Foundation and Shell

- Checkpoint A. Referensi dashboard-rebuild-01 dan dashboard-rebuild-02 ditinjau bersama alur Employee dan Division. Token Tailwind, tipografi, kontrol, panel, badge, header, tabel, Skeleton dan StatCard diselaraskan. Font lama dipertahankan.
- Checkpoint B. Motion menjadi satu-satunya dependensi langsung baru. DialogFrame berbasis dialog native dipakai bersama untuk detail, formulir dan konfirmasi. Sidebar dan topbar memakai menu sesuai peran dan alur logout yang sudah ada.
- Checkpoint C. TypeScript, ESLint terfokus, build produksi, 29/29 tes permanen dan git diff --check lulus. Build mencatat kegagalan permintaan BFF saat prerender. Node memberi peringatan deteksi tipe modul pada tes.
- [24 screenshot sebelum dan sesudah](design/screenshots/ui-r1/) berasal dari pratinjau Chrome terisolasi pada 1440, 390 dan 320px. Employee dan Division menampilkan kondisi gagal memuat karena pratinjau tanpa BFF. Tidak ada overflow horizontal pada main. Tab, Escape, tombol tutup, pemulihan fokus, kunci scroll, reduced motion, posisi menu akun, collapse dan drawer diperiksa. Pergantian properti akun Super Admin → Admin → Employee memperbarui menu dan menutup dropdown. Pergantian sesi nyata dan tabel berisi data belum diuji di browser.

Menunggu persetujuan untuk UI-R2 · Dashboard Rebuild. Urutan berikutnya UI-R3 · Attendance and Daily Report, UI-R4 · Application Consistency, lalu Phase 4.8 · Consolidated Final QA.

## UI-R2 · Dashboard Rebuild

A · Pemeriksaan fondasi. Build diagnostik mengidentifikasi 16 NEXT_PRERENDER_INTERRUPTED pada rute BFF. Handler meneruskan sinyal framework dengan unstable_rethrow sebelum pemetaan error aplikasi. Kontrak API dan autentikasi tetap. Urutan laporan memakai report_date lalu id menurun.

B · Admin dan Super Admin berbagi empat KPI, grafik mingguan, distribusi laporan dan dua tabel lima baris. Lima permintaan awal, termasuk metadata semua akun karyawan dan populasi aktif terpisah.

C · Employee memakai data akun, absensi hari ini, kalender dan riwayat pribadi, status dan riwayat laporan. Aksi menuju alur asli dengan actionFor dan reportLink.

D · Validasi dan tinjauan visual UI-R2, 17 Desember 2026

- Admin dan Super Admin memakai lima GET dashboard. Employees role employee per_page=1 untuk total, monitoring absensi hari ini per_page=5, monitoring week_start Senin per_page=1, monitoring laporan per_page=1 dan daftar laporan per_page=5. Tabel memakai tanggal laporan lalu ID menurun sesuai urutan Laravel.
- Employee memakai lima GET dashboard. Absensi hari ini, kalender bulan server, riwayat absensi per_page=5, laporan hari ini dan riwayat laporan per_page=5. Profil memakai konteks akun. Chrome mengukur satu GET auth/me tambahan pada masing-masing login baru. Hook mempertahankan cache, invalidasi dan refetch fokus, interval serta batas waktu yang ada. Tidak ada permintaan foto atau permintaan per karyawan.
- TypeScript, ESLint dashboard dan BFF, 29/29 tes permanen, build produksi dan git diff --check lulus. Build setelah perbaikan tidak lagi mencatat 16 interupsi prerender sebagai error. BFF tanpa sesi tetap mengembalikan 401.
- Chrome memakai Next.js standalone, NextAuth, BFF, Laravel dan Sanctum dengan SQLite terisolasi. Data sintetis tersimpan mencakup 13 karyawan aktif, 10 check-in, 4 check-out dan 7 laporan hari ini (53,8%). Kedua tabel memuat lima baris per peran. [15 screenshot](design/screenshots/ui-r2/) mencakup 1440, 390 dan 320px. Perbandingan kedua referensi menghasilkan penyesuaian tinggi kartu, total mingguan dan posisi teks aksesibilitas. Tidak ada luapan horizontal atau scrollbar dokumen tambahan pada ketiga lebar.
- Logout dan login berurutan Super Admin → Admin → Employee → Employee lain, riwayat kosong, populasi aktif nol, Skeleton, gangguan jaringan satu daftar dan retry berhasil diuji. Refetch laporan saat fokus mempertahankan judul tanpa animasi ulang yang teramati. Reduced motion diuji melalui emulasi Chrome. Edit laporan melalui halaman asli memperbarui tabel. Perubahan absensi pada data uji terlihat setelah muat ulang beserta perubahan tautan check-in menjadi check-out dan kelayakan laporan.
- Batas verifikasi mencakup SQLite, viewport emulasi dan perubahan absensi melalui fixture. Belum menguji MySQL, kamera, GPS atau cache setelah pengiriman absensi langsung di browser pada tahap ini. Tidak ada perubahan database operasional. UI-R2 menunggu tinjauan sebelum UI-R3.

## UI-R3 · Absensi dan laporan harian

A · Absensi manajemen memakai empat StatCard, filter yang dapat dibuka, pencarian, navigasi minggu dan matriks tujuh hari dalam satu panel. Identitas tetap melekat saat matriks digulir. Semua filter dan parameter pagination dipertahankan.

B · Panel hari ini, KPI bulanan, kalender, riwayat dan konfirmasi Employee memakai token UI-R1. Detail absensi memisahkan jam dan lokasi dari dokumentasi privat. Alamat tersimpan diprioritaskan, koordinat tetap menjadi cadangan.

C · Pelaporan manajemen memakai enam metrik, filter bersama dan aksi detail berlabel. Employee memakai formulir dan riwayat berdampingan pada desktop. Detail menampilkan waktu pengiriman, perubahan dan batas saat pengiriman. Kontrol catatan mengikuti hak penulis.

D · QA terfokus UI-R3 di Chrome dengan Next.js standalone, NextAuth, BFF, Laravel, Sanctum dan salinan SQLite berisi akun sintetis. [25 screenshot](design/screenshots/ui-r3/) mencakup tampilan 1440, 390 dan 320px. Acuan visual memakai UI-R2, halaman dan dialog Employee/Division serta referensi absensi. Gambar uji foto privat memakai ikon Alego.

- TypeScript, ESLint terfokus, build produksi, 29/29 tes frontend dan git diff --check lulus. Tidak ada luapan horizontal halaman pada lebar uji. Matriks mempertahankan tujuh hari dan posisi kolom nama saat digulir 420px.
- Admin dan Super Admin membuka monitoring, detail serta foto privat. Pencarian, filter divisi dan status, minggu, tanggal dan pagination diperiksa. Employee membuka kalender bulan sebelumnya dan halaman kedua riwayat. Akses ke foto karyawan lain mengembalikan 404. Detail memakai alamat tersimpan atau koordinat.
- Laporan Employee diuji sebelum check-in, saat dapat mengirim, dan saat sudah terkirim. Draf tetap ada setelah penyegaran status. Riwayat kosong, Skeleton, gangguan jaringan satu daftar dan retry diperiksa. Admin dan Super Admin hanya melihat kontrol pada catatan sendiri. CRUD Super Admin berhasil setelah menunggu refetch selesai. Employee hanya membaca catatan.
- Tab, scroll lock, Escape, pemulihan fokus dan reduced motion diuji. Saat konfirmasi dibuka dengan mouse atau Enter, Escape pertama mengembalikan fokus ke Hapus catatan dan Escape kedua menutup detail. Aktivasi terprogram melalui DOM click tanpa input pengguna dapat membuat Chrome mengirim dua event cancel terpisah dan menutup kedua dialog.
- Batas QA meliputi SQLite dan viewport emulasi. Belum menguji ulang jam tenggat nyata, perpanjangan jadwal dan respons mutasi ambigu di browser. MySQL, perangkat fisik, kamera, GPS, unggahan foto dan regresi lintas modul ditunda ke Phase 4.8. UI-R3 menunggu persetujuan sebelum UI-R4.

## UI-R4 · Konsistensi aplikasi

A · Employee dan Division mempertahankan struktur daftar, infinite scroll dan dialog. Refinemen mencakup hierarki judul, identitas karyawan, pencarian, filter, ikon aksi dan tombol bersama.

B · Login memakai Brand, field dan tombol bersama tanpa statistik contoh. Settings mempertahankan pemeriksaan Super Admin. Identitas ada di menu akun dan detail karyawan. Help dan halaman tertunda mengikuti aturan akses yang ada.

C · DialogFrame menangani Escape sebelum aksi bawaan browser agar satu penekanan hanya menutup dialog aktif. Tombol tutup dan requestClose tetap memakai cancel.

D · QA terfokus UI-R4 pada Next.js standalone, NextAuth, BFF dan Laravel dengan salinan SQLite sintetis. TypeScript, ESLint terfokus, 29/29 tes permanen, build produksi dan git diff --check lulus.

- CRUD Employee dan Division, simpan jadwal dan muat ulang, login, logout, pergantian tiga peran serta penolakan Settings untuk Admin dan daftar karyawan untuk Employee teruji. Tidak ada rute profil mandiri. Help tetap ditolak oleh navigation.ts sehingga konten placeholder tidak terlihat melalui rute tersebut.
- Regresi UI-R3 dikonfirmasi dari dua event cancel native. Tes browser terpisah lulus untuk aktivasi sintetis, Escape, fokus dan kunci gulir. Ulangi dari frontend_v2 dengan node tests/browser/nested-dialog.mjs <port-debug-Chrome> <port-Next> setelah membuka detail laporan berisi catatan milik akun QA di Chrome terisolasi. Enter, backdrop, Escape berurutan dan penghapusan catatan uji juga mempertahankan dialog induk sampai ditutup sendiri.
- Tinjauan 1440, 390 dan 320px mencakup login, Settings, Employee dan Division tanpa luapan horizontal halaman. Filter dan dialog menghormati reduced motion. [11 screenshot](design/screenshots/ui-r4/) dibandingkan dengan referensi dashboard dan UI-R2–R3.
- Phase 4.8 belum dimulai. Verifikasi MySQL, perangkat fisik, kamera, GPS dan regresi lintas modul masih menunggu persetujuan.

## 17 Desember 2026 · Phase 4.7.0 · Requirements and Architecture Planning

- Audit kode terbatas pada autentikasi, akses, akun/profil, absensi, jam kerja, laporan, audit dan dashboard. [Rencana ekstensi](EXTENSION_PLAN.md) memuat 18 aturan final, opsi teknis, risiko, pemulihan dan skenario penerimaan.
- Risiko utama meliputi CRUD profil yang juga menulis akun, penghapusan cascade, sesi lama dan snapshot jam yang belum menyimpan klasifikasi hari. Verifikasi skema target sebelum migrasi.
- Dokumentasi saja. Tidak ada implementasi atau uji runtime. Menunggu persetujuan 4.7A dan keputusan siklus akun pada bagian 13. Phase 4.8 dijadwalkan setelah 4.7F.

## Phase 4.7A · Operator, RBAC dan akun

- A · Fondasi Laravel, bearer Sanctum, guard profil, pemisahan tulis profil dan populasi aktif. SQLite in-memory dengan pdo_sqlite CLI, 35 tes, 545 asersi, 2 dilewati khusus MySQL. Skema aditif belum diterapkan ke database pengembangan atau operasional.
- B · API akun, RBAC, audit, revokasi dan pemulihan CLI. SQLite 58 asersi, MySQL 8.0.30 terisolasi 77 asersi dan 13 asersi konkurensi dua proses. Satu deaktivasi 200, satu 403, satu Super Admin tetap aktif.
- C · BFF eksplisit, manajemen akun, ruang Operator, notifikasi profil, pemilih akun dan arsip/pulihkan. TypeScript, ESLint terarah, build produksi dan 30 tes Node lulus.
- D · Validasi final SQLite in-memory 42 tes terdaftar, 38 lulus, 638 asersi dan 4 khusus MySQL dilewati. MySQL 8.0.30 lokal terisolasi memakai database sintetis baru. AccountTest 6 tes lulus, 128 asersi, termasuk dua pasang proses independen dengan barrier. Dua Super Admin saling menonaktifkan menghasilkan 200/403 dan satu tetap aktif. Dua Admin menautkan akun yang sama menghasilkan 201/409 dan satu profil. Regresi konkurensi absensi dan laporan lama tidak diulang pada MySQL dalam fase ini.
- Pemeriksaan agregat READ ONLY database lokal sebelum migrasi menemukan 3 akun Employee, 0 tanpa profil dan 0 profil tidak lengkap. Tidak ada perubahan ke data atau skema pengembangan dan operasional. Verifikasi ulang target aktual sebelum penerapan.
- Browser Chrome headless memakai NextAuth Credentials, BFF eksplisit dan Laravel MySQL terisolasi. Login empat role, pergantian Admin ke Operator setelah logout, guard halaman, detail dan formulir akun, pencarian kosong, kegagalan jaringan dan retry, form profil create/edit, notifikasi dan refresh setelah profil lengkap, pembatasan arsip, restore, perubahan peran, deaktivasi dan reaktivasi. Sebagian aksi mutasi, pemeriksaan akses monitoring dan data pribadi dilakukan lewat fetch BFF pada browser terautentikasi. Token lama tetap 401. Setelah arsip, fetch langsung segera 403, layar sebelumnya dapat bertahan hingga refetch. Navigasi ulang ke Absensi menampilkan pemberitahuan.
- [Empat screenshot sintetis](design/screenshots/phase-4.7a/) mencakup 1440, 390 dan 320 px. Dialog akun diperiksa dengan Tab, Escape, pemulihan fokus dan emulasi reduced motion. Tidak mengukur seluruh animasi atau menguji setiap kombinasi halaman dan viewport. QA browser mendahului penyesuaian akhir serialisasi tanggal bergabung, cleanup avatar dan sanitasi error backend. Tes backend dijalankan ulang sesudahnya.
- TypeScript, ESLint terarah, build produksi, 30 tes frontend dan git diff --check lulus. RTK 1.3.0 digunakan untuk status/diff dan gain. Penghematan global 402 token (1,2%). Diagnostik PHP, MySQL, frontend dan browser memakai output native.
- Lihat [kontrak API](API.md), [migrasi maju dan pemulihan](DATABASE.md) dan [26 aturan serta prosedur recovery](EXTENSION_PLAN.md). Riwayat keanggotaan tidak dapat direkonstruksi sepenuhnya. Pemulihan konsol hanya mengaktifkan kembali Super Admin terdaftar. Tidak ada simulasi pemulihan bencana, Google OAuth atau QA perangkat fisik. Phase 4.7B menunggu persetujuan.

## Phase 4.7B · Autentikasi Google

- A · Audit NextAuth 4.24.15, Sanctum bearer dan batas akses 4.7A. Regresi SQLite 7 lulus dari 9 dengan 137 asersi dan 2 khusus MySQL dilewati. Chrome terisolasi memakai NextAuth, BFF, Laravel dan MySQL sintetis untuk formulir akun/profil, empat peran, arsip, perubahan peran, deaktivasi dan pergantian akun. Migrasi aditif dan pemeriksaan konflik email tersedia. Tidak ada penerapan ke database pengembangan atau produksi.
- B · Verifikasi independen firebase/php-jwt 7.3.1, transaksi nonce dan revision, identitas, sesi server, revokasi dan recovery. MySQL terisolasi 5 tes GoogleTest dengan 146 asersi termasuk race dua proses dan perubahan lifecycle. Kunci RSA sintetis dan HTTP JWKS simulasi, tanpa login Google nyata.
- C · NextAuth dan BFF mengirim bukti melalui koneksi server, mempertahankan state/PKCE/nonce, menyimpan referensi sesi, memisahkan formulir email dan reset tautan, serta merender mode login dari runtime. Build produksi, TypeScript dan lint awal lulus. Browser dual dengan penyedia lokal lulus untuk empat role, pengulangan login, penolakan akun asing, sesi paralel dan revokasi.
- D · Pemulihan server tersedia melalui alego:recover-super-admin ID --replace-email. Pengujian terisolasi membuktikan penggantian, pencabutan sesi, reset, audit, login ulang dengan identitas pengganti sintetis dan rollback ketika audit gagal. [32 aturan, pemulihan dan prosedur cutover](EXTENSION_PLAN.md) menggantikan usulan sesi delapan jam. Mode lokal tercantum dual di kedua aplikasi, tetapi AUTH_EXCHANGE_SECRET belum ditemukan di kedua file lokal yang diperiksa. Konfigurasi efektif produksi tidak diverifikasi. Compose belum meneruskan seluruh variabel yang dibutuhkan. Tidak ada aktivasi, migrasi pengembangan/produksi atau perubahan hash lama.
- D · Tertahan sebelum persetujuan cutover. Setelah konfigurasi runtime aman dan persetujuan migrasi di lingkungan tujuan, lakukan Google OAuth nyata lewat dual dengan akun uji empat peran. Verifikasi login pertama dan ulang, minimal satu Super Admin aktif tertaut, pengelola lain, recovery uji dan rollback sebelum meminta persetujuan Google-only. Jangan membagikan kredensial atau kode OAuth. D.4 belum dilakukan.
- E · QA pra-cutover terisolasi. Sebelum interupsi, suite fitur SQLite mencatat 47 tes, 733 asersi dan 5 skenario MySQL dilewati. Sesudah penambahan regresi, GoogleTest terarah SQLite 7 lulus, 1 khusus MySQL dilewati, 124 asersi. GoogleTest MySQL 8 terisolasi 8 lulus, 201 asersi. Meliputi tanda tangan RSA sintetis, klaim salah, replay, izin reset, keunikan sub peka kapital, kedaluwarsa, login paralel, tabrakan penautan dan perubahan akun ketika login. Hasil terarah tidak dijumlahkan dengan suite sebelumnya.
- E · Build produksi lulus setelah koreksi status BFF 502 saat jaringan upstream gagal. TypeScript, ESLint terarah, 30 tes frontend termasuk pengujian waktu sesi dengan jam simulasi dan git diff --check lulus. Harness integrasi Next memberi peringatan penggunaan output standalone. Image Docker produksi tidak diuji. Audit Composer saat instalasi yang disetujui melaporkan 82 advisory pada 14 paket lama, perlu triase sebelum rilis. Tidak ada instalasi baru saat melanjutkan sesi.
- E · Browser Chrome headless memakai NextAuth, BFF dan Laravel aktual dengan endpoint penyedia OIDC lokal, kunci dan akun sintetis. Mode dual mencakup callback empat role, login ulang, akun asing ditolak, logout satu perangkat, login Credentials, data pribadi dan monitoring serta revokasi setelah ganti email. Mode google hanya di QA terisolasi mencakup UI, provider Credentials ditolak, registrasi tanpa password, pembatasan profil, penyelesaian, arsip, deaktivasi, Tab, Escape dan emulasi reduced motion. [Enam screenshot](design/screenshots/phase-4.7b/) mencakup 1440, 390 dan 320 px termasuk regresi profil 4.7A. Tidak ada layar Google pribadi. Proses QA dihentikan. Belum ada verifikasi eksternal, uji 24 jam waktu nyata, cutover atau QA pascaaktivasi.
- RTK 1.3.0 digunakan untuk status dan diff. Penghematan global terukur 402 token (1,2%). Pemeriksaan source, PHPUnit, MySQL, browser, TypeScript, ESLint dan tes Node menggunakan diagnostik native. Phase 4.7C belum dimulai.

## 17 Desember 2026 — Phase 4.7B.1 · Development

- Laravel local, MySQL 8.0.30 loopback 3306, absensi-alego. Backup privat di %LOCALAPPDATA%\Alego\Backups\20261217-231243\absensi-alego.sql (27.711 byte). SHA-256 cocok dan pemulihan MySQL terpisah cocok struktur serta isi 23 tabel. Instans uji sudah dihentikan dan direktori sementara dibersihkan.
- 4.7A sudah terpasang. Hanya 2026_12_19_000001_google_authentication dijalankan. Migrasi 19 → 20, pending 1 → 0, tabel 23 → 24. Tidak ada konflik normalisasi email. Digest seluruh kolom lama cocok segera setelah migrasi, termasuk ID dan tiga hash. Tetap 3 user, 3 profil, 1 divisi, 1 jadwal, 1 snapshot, 0 absensi dan 0 laporan. Password nullable, subject unik ascii_bin, kolom sesi, revisi kunci dan tabel nonce terverifikasi.
- Kedua server dual. Secret exchange acak 48 byte disimpan di berkas lokal yang diabaikan Git. Client ID cocok. Laravel /up dan Next /login 200, dua provider tersedia. Google start internal 401 tanpa otorisasi dan 200 dengan otorisasi. Redirect Google memuat callback yang benar, state, PKCE dan nonce. Belum ada callback eksternal.
- Credentials melalui NextAuth dan BFF berhasil pada tiga akun seeder yang dicocokkan dengan hash. Me 200, daftar akun 200 hanya Super Admin, profil karyawan 200 untuk Super Admin dan Admin, 403 untuk Employee. Absensi dan laporan hari ini Employee 200. Logout ketiganya berhasil, me 401. Pasca-smoke ada 3 last_login_at, 6 log, 2 percobaan Google, 0 tautan dan 0 token aktif. Pembatasan profil diuji terpisah melalui AccountTest SQLite, 3 tes lulus dengan 67 asersi.
- [Audit Composer](SECURITY_AUDIT_4_7B_1.md) mengonfirmasi 82 entri pada 14 paket. Tahan cutover sampai remediasi P0, uji ulang, verifikasi Google empat role termasuk Operator yang belum tersedia, recovery dan persetujuan eksplisit. Konfigurasi Cloud dan kepemilikan alamat uji belum diverifikasi. Tidak ada perubahan produksi atau aktivasi Google-only.

## 18 Desember 2026 — Phase 4.7B.2.1

- A selesai. Pengguna mengonfirmasi login Google nyata sebelum patch, terpisah dari OIDC sintetis. Cakupan role belum dikonfirmasi. Audit ulang 82 ID identik pada 14 paket (12 high, 55 medium, 15 low). Rencana penanganan mencakup 14 patch minimum hasil hitung ulang Packagist, pin sementara saat resolusi, dry-run tanpa skrip, lalu tolak paket baru atau perubahan lain. Salinan kedua file Composer diverifikasi di %LOCALAPPDATA%\Alego\Backups\composer-47b21.
- B selesai. Dry-run lalu update terarah 15 versi termasuk promises 2.6.2 dan PSR-7 2.13.8 wajib Guzzle. Tanpa penambahan atau penghapusan paket. Vendor sesuai lock, platform lulus, audit lock 0. Peringatan validasi pin JWT 7.3.1 tetap dicatat.
- C selesai. SQLite Feature 50 tes termasuk 5 skip MySQL, 767 asersi. MySQL 8 terisolasi 15 lulus, 366 asersi (GoogleTest, AccountTest dan konkurensi termasuk absensi). Recovery sintetis lulus.
- D selesai. TypeScript, lint terarah, build dan 30 tes frontend lulus. Chrome dengan OIDC sintetis, BFF dan Laravel aktual lulus empat role, sesi, perpindahan akun, profil, upload JPEG dan laporan. Race Daily Report MySQL terpisah lulus 1 tes 19 asersi.
- E selesai. Audit akhir paket terpasang 0 advisory. [Laporan dan prosedur](SECURITY_REMEDIATION_4_7B_2_1.md). Siap review 4.7B.3 setelah persetujuan. Uji Google nyata pascapatch serta recovery akun uji masih diperlukan sebelum aktivasi. Tetap dual.

## 18 Desember 2026 — 4.7B.2.2

- A · Kebijakan hybrid terpusat saat transaksi login, resolusi sesi dan Sanctum. Token hybrid dibedakan dengan prefiks. Pengguna mengonfirmasi Google nyata empat role termasuk izin, logout dan login ulang di dual setelah remediasi. Belum ada cutover.
- B · Migrasi maju disiapkan. Bcrypt tetap, kata sandi sementara 24 jam, pembatasan sesi dan perubahan transaksional. Seeder tidak dijalankan.
- C · Registrasi, promosi, demosi, recovery CLI dan persiapan cutover teraudit diimplementasikan. Pengujian terisolasi menyusul.
- D · Login hybrid, halaman /password, BFF eksplisit, status kredensial dan dialog penyerahan sekali. Regresi awal 4 tes hybrid SQLite lulus 88 asersi. Pemeriksaan baca-saja menemukan satu Super Admin aktif dengan hash cocok kata sandi seeder lama di bawah batas minimum. Tidak ada rotasi atau seeding development.
- E · SQLite Feature 57 tes, 51 lulus, 6 dilewati khusus MySQL, 875 asersi. MySQL 8 terisolasi 23 lulus, 550 asersi termasuk race callback dengan promosi, akun, absensi dan laporan. Setelah penambahan pengujian bootstrap kosong dan pengamanan prompt tersembunyi, pengujian terarah SQLite 2 lulus, 30 asersi. Tidak dijumlahkan ulang. Seeder lama memuat password literal dan create tanpa audit. Bootstrap baru hanya untuk instalasi kosong. Pemeriksaan development baca-saja, seeder dan migrasi tidak dijalankan di sana.
- E · TypeScript, lint terarah, build, 30 tes frontend lulus. Chrome headless dengan NextAuth, BFF, Laravel dan OIDC sintetis lulus matriks delapan kombinasi, pergantian akun, login ulang, dialog sekali, fokus dan Escape, sesi terbatas, penggantian wajib, promosi/demosi dan revokasi. Layout 1440/390/320 dan emulasi reduced motion. [Screenshot aman](design/screenshots/phase-4.7b-hybrid/). Audit Composer lock 0 advisory. Checksum dependensi tidak berubah. RTK global 402 token (1,0%). Diagnostik native untuk Composer, PHPUnit, Git, browser dan frontend.
- F · [Runbook development](ARCHITECTURE.md#hybrid-4722) tersedia. Belum ada izin migrasi, penggantian password, pembersihan tautan atau cutover. Sesi Google nyata empat role terkonfirmasi di dual sebelum hybrid. Uji Google nyata hybrid, recovery terminal nyata dan pemeriksaan operasional setelah aktivasi masih tertunda. Tidak memulai 4.7C.

## 18 Desember 2026 — 4.7B.3A

- A · Target loopback Laragon absensi-alego terverifikasi lewat konfigurasi efektif, hostname lokal, UUID server yang sama, direktori data dan port 3306. Dual di Next dan Laravel. Hanya 2026_12_20_000001_hybrid_credentials tertunda. Empat akun aktif tertaut, satu per role.
- B · Dump privat MySQL 8.0.30 InnoDB di %LOCALAPPDATA%\Alego\Backups\20261218-093032\absensi-alego.sql, 35.423 byte. SHA-256 81508cc667798ad71c4f694a802cf2bea215a115c34dc1ecabc12bb8cb8e03bb. Pemulihan independen port 19362 lulus perbandingan metadata kolom, struktur dan digest seluruh baris 24 tabel.
- C · Migrasi hybrid saja berhasil. 21 migrasi terpasang, 0 tertunda. Empat kolom sesuai default false/null. Perbandingan pascamigrasi pada 24 tabel lulus untuk seluruh data dan struktur lama, termasuk ID, email, hash dan tautan. Satu-satunya tambahan baris adalah catatan migrasi.
- D · [Rotasi manual](ARCHITECTURE.md#47b3a--rotasi-manual-development-dalam-dual) tersedia di /password sesudah login Credentials Super Admin. Tidak ada rotasi oleh agen. /up dan /login 200, provider Google dan Credentials aktif, /password anonim mengarah ke login, me anonim 401. Guard exchange menerima konfigurasi server dan menolak payload kosong dengan 422. Tidak mengulangi OAuth nyata.
- E · Preview alego:prepare-hybrid tanpa opsi perubahan di transaksi baca-saja berhasil. Satu kandidat permanen, satu tautan Super Admin dan tiga role Google tertaut. Satu sesi Google aktif saat pemeriksaan. Flag wajib ganti dan hybrid_managed false. Preview tidak membuktikan kekuatan hash. Riwayat bbfc3df memuat literal di DatabaseSeeder.php serta UserFactory.php. Hash Super Admin aktif masih cocok dengan nilai lama yang tidak memenuhi syarat. Perlakukan sebagai terekspos. Tinjau penggunaan ulang dan akses histori secara terpisah. Tidak ada penulisan ulang Git.
- Validasi terarah SQLite in-memory 3 tes permanen 42 asersi (bootstrap, rotasi dual sintetis, replay/sesi dan konfigurasi), ditambah 1 tes sementara 13 asersi (migrasi atas akun lama, akses anonim 401, Google Super Admin dan Credentials Admin 403, Credentials Super Admin mencapai validasi). Pengujian sementara mengisolasi guard antarpermintaan setelah run awal mewarisi guard sebelumnya. Composer audit lock 0 advisory. RTK global 402 token (0,9%). Diagnostik native untuk MySQL, PHP, HTTP, audit dan Git. Belum ada perubahan mode, tautan atau kredensial. Tidak memulai 4.7C.

## Penyempurnaan login

Pada dual dan hybrid, Google tampil pertama. Pilih ikon perisai Akses Super Admin di sebelah logo Alego untuk membuka formulir Credentials, termasuk sebelum rotasi manual di /password. Panah kembali membersihkan isian dan error. Provider tunggal tetap mengikuti konfigurasi. TypeScript dan ESLint terarah lulus. Chrome memverifikasi perpindahan dua arah dengan tinggi panel tetap di 1440 dan 390 px. [Screenshot](design/screenshots/login-ui/).

## 4.7B.3B · A — Kebijakan akses

Verifikasi seeder dan izin terintegrasi selesai. Batas sandi baru dan pemeriksaan cutover diselaraskan menjadi minimal 8 karakter dan maksimal 72 byte.

B — Formulir Admin cukup nama dan email Google dengan pilihan peran oleh Super Admin. Kolom profil lama tetap tersimpan. Divisi, jabatan dan tanggal bergabung wajib untuk Employee.

C — MySQL lokal 8.0.30, kedua aplikasi dual. Pratinjau prepare-hybrid menemukan satu kandidat permanen. Tidak ada timestamp atau audit rotasi pada Super Admin aktif dan pemilik belum berhasil login. Cutover ditunda sebelum backup baru dan mutasi. Tidak ada perubahan sesi, identitas, mode atau database development.

D — Audit Trail Operator menggunakan GET /api/audit-trail dan BFF eksplisit. Daftar dan detail hanya memakai proyeksi peristiwa yang diizinkan. Identitas dan peran memakai data akun saat ini karena log tidak menyimpan snapshot peran.

E — SQLite terisolasi lulus 7 tes terarah setelah isolasi variabel bootstrap pada tes seeder. TypeScript, ESLint terarah, 7 tes frontend dan build produksi lulus. Smoke Chrome dengan SQLite, NextAuth, BFF dan Laravel dalam hybrid sintetis lulus untuk login Credentials Super Admin, pembuatan Admin minimal, batas formulir Admin, penolakan audit Admin dan modal Operator (Escape, desktop dan mobile). Google nyata hybrid dan konkurensi MySQL tidak diuji di fase ini.

F — Client ID, mode dan konfigurasi pertukaran lokal cocok. Port 8000 semula tidak aktif. Setelah Laravel dinyalakan di loopback, /up merespons 200. Masuk lewat ikon perisai, ganti sandi di /password dan konfirmasi login ulang. Sebelum cutover verifikasi backup terbaru, ulangi pratinjau dan ikuti runbook ARCHITECTURE.md. Jangan gunakan seeder untuk pemulihan.

## 4.7B.3C · Preflight

MySQL 8.0.30 lokal terverifikasi. Super Admin ID 1 aktif, sandi permanen, rotasi teraudit dan login sesudahnya terkonfirmasi. Pratinjau dual menemukan satu kandidat, tanpa tautan Google Super Admin. Konfigurasi Google dan pertukaran cocok. Backup privat hybrid-20261218-143610/dev.sql (24 tabel, 32.206 byte) cocok SHA-256 dengan dump kedua. Rollback mengikuti runbook, tanpa memulihkan sesi lama.

### 4.7B.3C · Aktivasi tertunda dan validasi

Rotasi kedua teraudit pada 14.37.35 WIB, sesudah login 14.31.42. Backup pengganti privat hybrid-20261218-143841/dev.sql (31.901 byte, 24 tabel) sesuai SHA-256 dua dump. Pratinjau satu kandidat tanpa tautan. Terminal interaktif --apply ditutup tanpa bukti sukses. Tidak ada event auth.hybrid.prepare atau unlink baru. Pencabutan sesi tercatat bersama rotasi. Pemeliharaan berakhir, kedua aplikasi tetap dual. Wajib verifikasi login Credentials terbaru, perbarui backup dan jalankan kembali prosedur interaktif.

Tujuh tes SQLite terarah lulus setelah mengisolasi status pemeliharaan dan variabel bootstrap. Laravel /up, login dan daftar provider HTTP 200 dalam dual. Verifikasi nyata hybrid menunggu aktivasi.

### 4.7B.3C · Verifikasi lanjutan 18 Desember 2026

Pemilik mengonfirmasi login, tetapi Laravel lokal dan MySQL absensi-alego masih menunjukkan last_login_at 14.31.42 WIB sebelum rotasi 14.37.35. Belum ada auth.login setelah rotasi, sesi Credentials atau audit auth.hybrid.prepare. Tidak ada tautan Google Super Admin atau callback tertunda. Checksum backup 14.38.41 cocok. Tidak ada pengulangan --apply tanpa bukti login lokal. Mode kedua aplikasi dual, maintenance nonaktif. Login melalui ikon perisai di localhost:3000, tanpa rotasi lanjutan. Setelah login, periksa perubahan sejak backup dan gunakan terminal interaktif Artisan.

SQLite terisolasi lulus 7 tes (164 asersi). Laravel /up, halaman login dan daftar provider merespons HTTP 200. Belum ada verifikasi nyata hybrid.

### 4.7B.3C · Diagnosis lanjutan 18 Desember 2026

MySQL lokal absensi-alego menunjukkan tabel migrations, activity_logs dan users dibuat pada 14.48.47–49 WIB, lalu dua peristiwa account.bootstrap. Penyebab pembuatan ulang tidak diketahui. Ini menjelaskan hilangnya metadata lama, bukan selisih zona waktu. Backup sebelum perubahan tetap disimpan. Identitas dan sandi bootstrap Super Admin cocok dengan akun pascarotasi di backup terverifikasi. Login Credentials baru 14.49.18 WIB memperbarui last_login_at, menulis auth.login dan membuat sesi yang digunakan pukul 14.49.23, berlaku maksimal 24 jam. Resolusi sesi tidak membuat login baru. Tidak ditemukan cacat autentikasi.

Kedua proses lokal sesuai workspace, konfigurasi pertukaran cocok, Laravel tanpa cache konfigurasi. Backup pengganti privat hybrid-20261218-145015/dev.sql (29.244 byte, 24 tabel) lolos pembandingan SHA-256 dua dump. Pratinjau satu kandidat aktif ID 1 tanpa tautan Google. Belum ada aktivasi. Kedua mode tetap dual sampai operator menjalankan php artisan alego:prepare-hybrid 1 --apply dalam jendela pemeliharaan dengan konfirmasi interaktif tersembunyi. Setelah sukses, periksa audit dan revokasi sebelum menyelaraskan mode serta memulai ulang layanan. Jangan pulihkan sesi lama.

### 4.7B.3C · Aktivasi development selesai

18 Desember 2026, auth.hybrid.prepare pukul 14.52.19 WIB, exit 0 dikonfirmasi pengguna. Satu sesi dicabut, nol token dan callback tertunda tersisa saat pemeriksaan. Super Admin aktif tanpa tautan Google. Tidak ada pengulangan perintah. Backend dan frontend development efektif AUTH_MODE=hybrid. Cache konfigurasi Laravel dibersihkan, layanan dimulai ulang dan maintenance diakhiri setelah konfigurasi cocok.

Matriks delapan kombinasi lulus pada model sintetis lengkap. SQLite terisolasi 3 tes, 49 asersi. Provider Google dan Credentials tersedia. /up dan /login 200, akses anonim /api/auth/me dan /api/bff/audit-trail 401. Login pribadi Super Admin dan Google nyata ketiga peran di hybrid masih memerlukan verifikasi manual. Tidak ada perubahan production.

## 4.7C.1 · A — Fondasi observabilitas

Audit Trail tetap sumber audit bisnis. Telemetri memakai agregat terpisah, token Sanctum yang ada dan scheduler Laravel. Tanpa perubahan kebijakan login atau migrasi development.

B — Middleware terminasi mengagregasi waktu respons, kelas status, metode dan pola route per menit dengan upsert atomik. Histogram menyimpan hitungan bucket, tanpa payload.

C–E — Kunjungan per jam dengan pseudonim, sesi aktif, ringkasan WIB, probe lokal, heartbeat, anomali dan pembersihan agregat terjadwal ditambahkan. Dashboard tidak dibuat.

F–G — Retensi 30 hari terbatas pada tabel monitor. Enam handler GET BFF eksplisit, kontrak TypeScript dan sinyal kunjungan tanpa URL atau isi halaman. Tidak ada UI monitoring.

H — Pengukuran lokal pada MySQL 8.0.30 QA dengan GET /api/auth/me sintetis. Setelah 20 pemanasan, 100 sampel per kondisi berselang-seling pada kernel Laravel yang sama termasuk terminate. Monitoring nonaktif rata-rata 3,658 ms, median 3,512 ms, p95 4,612 ms. Aktif rata-rata 6,068 ms, median 5,923 ms, p95 7,009 ms. Tambahan rata-rata 2,410 ms termasuk persistensi pascarespons. Bukan tolok ukur latensi jaringan atau kapasitas produksi.

I–J — SQLite 8 lulus, 154 asersi termasuk regresi autentikasi dan Audit Trail, satu kasus khusus MySQL dilewati. MySQL 8 terisolasi 5 lulus, 127 asersi termasuk 4 proses × 50 pembaruan, hasil 200. TypeScript, ESLint terarah, schedule:list dan git diff --check lulus. Heartbeat setiap menit dan retensi setiap lima menit terdaftar. Instance QA sudah dihentikan. Belum ada migrasi development, pengujian browser atau verifikasi scheduler aktual development. Kontrak, skema, batas pengukuran dan roadmap didokumentasikan. Tidak ada UI dashboard atau pekerjaan fase berikutnya.

## 4.7C.2 · A — Persiapan

MySQL lokal 8.0.30 sudah menjalankan migrasi monitoring pada batch 2. Tidak ada migrasi tertunda. Backup privat monitoring-20261218-182857/dev.sql (29 tabel, 36.971 byte) cocok SHA-256 dua dump. Tidak menjalankan migrasi atau seed development. Recharts sudah tersedia.

B — Navigasi Monitoring dengan empat halaman khusus Operator. Dashboard tiga peran lain dan Audit Trail tetap memakai komponen sebelumnya. Filter anomali dan urutan latensi opsional diterapkan sebelum pagination.

C–G — Dashboard Operator, analitik trafik, performa API, kesehatan dan anomali memakai data aktual, Recharts, StatCard, Modal serta QueryProvider yang ada. Refresh 30 detik, cache per akun, penanganan gagal per bagian dan rentang tanggal WIB.

H–I — TypeScript, ESLint terarah, 7 tes frontend, 2 tes SQLite (53 asersi) dan build Next.js lulus. Untuk pemeringkatan lintas halaman, performance menerima sort=latency atau requests. Anomalies menerima status active/resolved, severity warning/critical dan category failed_login/server_error/latency/volume/heartbeat. BFF hanya meneruskan parameter terdaftar. Dashboard mengambil traffic, performance, health, anomalies dan Audit Trail. Tidak ada panggilan overview redundan.

Chrome terisolasi dengan NextAuth, BFF, Laravel, SQLite dan OIDC sintetis memverifikasi akses empat peran, navigasi Operator, nilai grafik, filter, pagination, modal dan fokus, reduced motion, skeleton, hasil kosong, simulasi 503 dan retry. Satu permintaan per sumber monitoring per interval, berhenti saat visibilityState disimulasikan hidden. Screenshot 1440, 390 dan 320 px di docs/design/screenshots/phase-4.7c2/. Google nyata, scheduler development dan kontrak filter baru di MySQL belum diuji dalam fase ini.

## 4.7C.3 — Pemeriksaan awal

MySQL development lokal diperiksa tanpa mutasi. Heartbeat kosong dan proses scheduler tidak terdeteksi. Ditambahkan mutex per tugas monitoring serta penanda sumber HMAC dari BFF untuk mengganti IP bersama. Validasi terisolasi berlangsung.

4.7C.3 — Scheduler, metrik, anomali, konkurensi, hybrid dan akses audit lulus di MySQL QA. Fixture CRUD lama menerima 422 karena mengirim user_id. Disesuaikan dengan registrasi terintegrasi untuk uji ulang. Build, TypeScript, ESLint dan 12 tes frontend lulus.

4.7C.3 — Validasi akhir terarah lulus. Dua sumber NextAuth menghasilkan 2 dan 3 penolakan terpisah. Kueri trafik hari ini 8 → 7. Overhead kernel +3,971 ms termasuk terminate. Uji ulang CRUD dan scheduler lulus, termasuk status degraded. Chrome sintetis memverifikasi RBAC, perpindahan akun, polling, prefetch dan retry. Scheduler development belum aktif saat diperiksa. Lihat [hasil dan keterbatasan](qa/MONITORING_QA.md).

## 4.7D.1 — Kalender kerja

Backend awal: versi mingguan per tanggal WIB, hari libur unik, resolver, transaksi dengan lock jadwal global, audit dan status laporan opsional. Migrasi hanya untuk QA terisolasi.

4.7D.1 — 13 uji backend terarah lulus di SQLite (230 assertion) dan MySQL QA (308 assertion). Tiga bagian Pengaturan, BFF dan data layer terhubung. Validasi browser menyusul.

4.7D.1 — Validasi UI dan integrasi selesai. TypeScript, ESLint terarah, 17 tes frontend dan build lokal lulus. Chrome QA dengan Laravel, NextAuth, BFF dan MySQL sintetis memverifikasi simpan mingguan, CRUD, tahun, duplikat, Escape dan penolakan Admin. Selector QA awal mengenai dialog tertutup, uji ulang dialog aktif lulus. Audit Trail hanya menampilkan ringkasan kalender. Uji kalender terakhir lulus di SQLite dan MySQL. Bukti 1440 dan 390 px di docs/design/screenshots/phase-4.7d1/. Migrasi development belum disetujui. Perubahan berlaku mulai hari ini WIB, riwayat lampau terkunci. Tidak ada implementasi izin atau koreksi.

## 4.7D.2 — Izin, sakit dan cuti

A. Migrasi, reservasi tanggal efektif unik, histori versi, akses lampiran privat, audit dan pengamanan perubahan kalender dibuat. Penugasan hanya untuk Employee aktif berprofil lengkap. Belum dimigrasikan ke development.

B. Check-in memeriksa izin sebelum foto dan di dalam lock jadwal, matriks memisahkan izin dari belum check-in. Laporan pribadi dan monitoring mengenali exempt dan mempertahankan submitted.

C. Tab izin administrasi dan riwayat pribadi, formulir, detail, pratinjau, BFF, cache per akun serta indikator absensi dan laporan terhubung. Validasi antarmuka berlangsung.

D. Validasi terarah — SQLite 7 tes/199 assertion dan MySQL 8 terisolasi 9 tes/291 assertion lulus, termasuk dua proses berebut tanggal check-in. Penyesuaian fixture menyamakan mode dan waktu penerbitan token worker serta menguji kegagalan melalui event audit. TypeScript, ESLint, 30 tes frontend dan build lokal lulus. Chrome sintetis memverifikasi pembuatan, edit setelah pratinjau, unduhan pribadi, exempt, pembatalan dan penolakan Operator. Bukti di docs/design/screenshots/phase-4.7d2/. Migrasi D.1 dan D.2 belum diterapkan ke development.

D. Build akhir diuji ulang di database browser terpisah. Skrip awal salah mengenali deskripsi halaman sebagai pratinjau siap. Setelah menunggu hasil API di dialog aktif, alur lengkap tambah, ubah, baca pribadi, unduh lampiran, pembatalan dan larangan Operator lulus. OAuth sintetis. Tidak ada perubahan autentikasi.

## 4.7D — Migrasi development · 19 Desember 2026 WIB

- Laragon lokal 127.0.0.1:3306, MySQL 8.0.30, absensi-alego. D.1 sudah tercatat batch 3. Hanya 2026_12_23_000001_create_employee_leaves dijalankan via --path pada batch 4. Pending 0.
- Backup privat %LOCALAPPDATA%\Alego\Backups\D47_20261219_041918\development.sql (42.029 byte), SHA-256 C3E2187AD3DDADC38AE90B550916C98208D0B470F4274EF7FD0527083FC26535. Pemulihan MySQL terisolasi port 19361 berhasil. Hitungan per tabel di before.json dan after.json. Skema dan sidik data 31 tabel lama cocok setelah normalisasi deklarasi charset, pengecualian heartbeat scheduler dinamis dan entri migrasi baru.
- 31 → 34 tabel, 23 → 24 migrasi. Tetap 2 akun, 1 token, 0 sesi tabel sessions, 0 karyawan, 0 absensi, 0 laporan, 10 log aktivitas, 10 bucket API, 2 baris kunjungan dan 1 anomali. Hash kredensial dan tautan Google tidak berubah. Kolom, indeks termasuk reservasi unik dan FK diperiksa. Kalender Senin–Jumat, tanpa libur, 5 hari efektif dalam 7 hari.
- Hybrid kedua aplikasi dipertahankan. GET /up, /login dan /api/auth/providers 200. Google dan Credentials tersedia. BFF kalender dan izin tanpa sesi 401. Resolver, preview dan pembacaan daftar izin berhasil. Tidak ada login pribadi, seeder atau mutasi bisnis. Status ini menggantikan catatan migrasi tertunda D.1/D.2.

## 4.7E — Koreksi absensi

A. Preflight development baca-saja menunjukkan batch 4 tanpa migrasi tertunda sebelum implementasi. Migrasi baru, ledger append-only, lock, versi dan penyimpanan bukti privat dibuat untuk validasi terisolasi.

B. Otorisasi Laravel berbasis role dan kepemilikan, foto versi privat, audit teknis terbatas, pembaruan versi saat check-out. Snapshot jam hanya diambil untuk hari ini. Tidak ada perubahan tenggat atau data laporan historis.

### 4.7E — C · UI dan BFF
Tab riwayat sesuai akun, formulir manual dan koreksi berversi, perbandingan waktu, bukti privat serta invalidasi cache terhubung. Validasi browser menyusul.

### 4.7E — D · Pemulihan QA
SQLite 4/141 asersi, MySQL 5/184 termasuk balapan check-out, 29 tes frontend dan lint lulus. Build Next menyelesaikan TypeScript dan menghasilkan rute koreksi. Langkah berikutnya adalah uji browser pada MySQL QA 19361, dokumentasi kontrak dan diff check. Migrasi development E belum diterapkan.

### 4.7E — D · Validasi selesai
TypeScript dan ESLint terarah lulus. Build produksi dipakai pada Chrome dengan NextAuth, BFF, Laravel dan MySQL privat. Super Admin berhasil mencatat manual, mengoreksi dan menghapus check-out, menutup dialog dengan Escape serta membuka riwayat. OIDC sintetis untuk Employee (dua entri sendiri) dan Operator (403). Bukti visual di docs/design/screenshots/phase-4.7e/ (1440 dan 390 px). Kontrak API, skema, roadmap dan aturan alasan opsional diperbarui. Langkah tersisa di luar QA adalah persetujuan migrasi development 2026_12_24_000001_create_attendance_corrections.

### 4.7D.1–4.7E · Migrasi development selesai
Laragon 127.0.0.1:3306, absensi-alego, MySQL 8.0.30. D.1 dan D.2 sudah tercatat batch 3 dan 4. Hanya 2026_12_24_000001_create_attendance_corrections diterapkan batch 5, tanpa pending. Cadangan privat %LOCALAPPDATA%\Alego\Backups\D-E-1797734187292\backup.sql (47.791 byte, SHA-256 terverifikasi) dipulihkan ke MySQL terisolasi 19481. Seluruh 34 tabel dan 67 baris cocok, termasuk kesetaraan deklarasi utf8mb4. Instans verifikasi dihentikan.
Enam kolom absensi, indeks unik, FK dan trigger UPDATE/DELETE diperiksa. Perbandingan seluruh nilai lama setelah migrasi dan smoke test sesuai, termasuk akun, sesi dan token. Hybrid tetap aktif. GET tanpa autentikasi untuk weekly, leaves dan attendance-corrections melalui kernel Laravel menghasilkan 401. Resolver dan kedua repository berhasil dibaca dengan sesi SQL read-only. Tidak ada uji tulis atau login browser.

### 4.7F — A · Perhitungan backend
Agregasi seluruh populasi terfilter, kalender versi WIB, izin efektif, kehadiran sukarela dan kewajiban laporan terpisah dari status. SQLite memverifikasi 90% dan 88,89% pada halaman kedua serta penyebut nol. Integrasi detail dan periode izin akan divalidasi bersama modul.

### 4.7F — B · Dashboard pengelola
Kartu memakai populasi aktif dari monitoring. Grafik membedakan hari nonkerja, rasio memakai penyebut wajib dari API, tabel menampilkan izin dan asal absensi. Riwayat koreksi memakai kueri akun yang sama.

### 4.7F — C · Dashboard karyawan dan modul
Periode izin, kalender, asal absensi, riwayat pribadi dan kewajiban terhubung. Monitoring dan detail laporan memisahkan status kirim dari kewajiban. Memakai invalidasi akun yang ada dan menandai cache izin usang saat hari berganti.

### 4.7F — D · Validasi
MySQL QA 8 tes/389 asersi, SQLite terarah termasuk riwayat dan detail opsional, frontend 30 tes, TypeScript, lint terarah dan build produksi lulus. Browser NextAuth/BFF/Laravel MySQL dengan akun sintetis dan OIDC simulasi memverifikasi Admin dan Super Admin 81/90 (90%) serta 72/81 (88,89%), monitoring dan Employee. Bukti docs/design/screenshots/phase-4.7f/ pada 1440 dan 390 px. Kalender fixture mengaktifkan hari uji. Tidak ada migrasi development. Perubahan hari diuji dengan waktu simulasi. Historis keanggotaan tim tidak tersedia.

### 4.8A · A — Baseline dan autentikasi
SQLite memori 77 tes/1377 asersi, 1 error bootstrap, 9 khusus MySQL. MySQL 8.0.30 privat port 19361, skema baru 77/1931, error bootstrap sama dan 4 kegagalan. Matriks hybrid, sesi dan kepemilikan lulus. Fixture bootstrap sebelumnya membaca konfigurasi lokal, worker akun/laporan memakai mode berbeda dari induk. Isolasi fixture diperbaiki. Berikutnya ukur jumlah query dan validasi ulang kedua mesin.

### 4.8A · B — Bisnis
SQLite final 68 lulus, 9 khusus MySQL, 1410 asersi. Pengujian 100 karyawan pada filter divisi dan halaman kedua memverifikasi 81/90 dan 72/81. Perbandingan 5 dan 50 baris menghasilkan 13/13 query absensi, 7/7 laporan. Berikutnya periksa hasil MySQL kedua, FK dan indeks unik.

### 4.8A · C — Integritas dan konkurensi
MySQL kedua 76 lulus, 1984 asersi dan satu tes bootstrap SQLite dilewati. Sembilan tes multiproses lulus. 23 FK tanpa orphan, indeks unik inti sesuai. Jumlah query MySQL sama dengan SQLite untuk 5 dan 50 baris. Selanjutnya verifikasi akhir privasi dan retensi.

### 4.8A · D — Privasi dan monitoring
Bukti privat dan watermark, geocoding simulasi, rollback, akses audit, isolasi kegagalan monitoring, heartbeat dan retensi lulus. Composer audit exit 0, daftar advisory kosong. Berikutnya pertahankan pemeriksaan daftar global dengan pembanding sebelum fixture, hapus cetak diagnostik query dan verifikasi tes terdampak.

### 4.8A · E — Validasi akhir
Semua 77 kasus berjalan pada sedikitnya satu mesin. Dua tes terakhir lulus ulang SQLite 2/128 dan MySQL 2/141. Lihat docs/qa/COMPREHENSIVE_BACKEND_QA.md untuk baseline, hasil penuh dan batasan. Perubahan hanya tes dan dokumentasi. 4.8B belum dimulai.

### 4.8B · A — Baseline
33 tes frontend lulus, tsc --noEmit, ESLint penuh dan next build exit 0. Uji nested-dialog memerlukan detail laporan dengan catatan milik admin. Berikutnya login empat peran pada instans QA privat dan uji browser.

### 4.8B · B — Akses
Credentials Super Admin dan OIDC sintetis Operator/Admin/Employee lulus. Google Super Admin ditolak. Logout Operator → Admin dalam tab yang sama, drawer 390, refresh, back/forward, URL terlarang, audit dan API terlarang diuji. Akun nonaktif ditolak, profil tidak lengkap dan arsip 403, token QA kedaluwarsa dan dicabut 401. Berikutnya cek status pembatalan izin tanpa mengulang mutasi, verifikasi pencatatan manual dan perbaiki avatar detail yang hanya berisi inisial meski file sudah diunggah.

### 4.8B · C — Alur bisnis
Chrome et MySQL isolés. Pembuatan dan perubahan divisi, karyawan baru, arsip/pemulihan, izin dengan lampiran privat, pembatalan, kamera simulasi, koreksi, laporan dan catatan diuji. Dashboard 100/90/81/72 sesuai. Avatar tersimpan tetapi detail hanya menampilkan inisial (P2). Lanjutkan verifikasi gambar setelah build.

### 4.8B · D — Responsif
Dashboard dan matriks stabil tanpa luapan halaman di 1440/1024/768/390/320. Escape dan fokus dialog bertumpuk lulus. Bukti di docs/design/screenshots/phase-4.8b/.

### 4.8B · E — Ketahanan
Respons simpan laporan hilang setelah server berhasil. Klik ganda menghasilkan satu POST. Uji 503 riwayat koreksi → Coba lagi memulihkan 5 baris. Trafik bertambah satu selama 32,7 detik aktif, nol selama 32,5 detik tersembunyi. Pemulihan otomatis setelah offline belum konklusif. Berikutnya finalisasi register dan cek diff.

### 4.8B · F/G — Perbaikan dan laporan
P2 avatar detail diperbaiki dan gambar terverifikasi di browser. 34 tes, TypeScript, lint terarah dan build lulus. Lihat docs/qa/COMPREHENSIVE_FRONTEND_QA.md. Langkah berikut di 4.8B adalah mereproduksi pemulihan offline dengan pencatatan respons dan fokus, lalu menuntaskan daftar cakupan yang tersisa. 4.8C belum dimulai.

### 4.8C — Penutupan Phase 4
Implementasi dan QA otomatis dalam cakupan 4.8A/B selesai. Tidak ada penghambat rilis terkonfirmasi yang masih terbuka. Tinjauan kode menunjukkan QueryClient menerima peristiwa online bawaan, melanjutkan kueri tertunda dan dapat memuat ulang kueri aktif yang sudah kedaluwarsa. Monitoring memakai staleTime dan interval 30 detik, retry nonaktif dan polling latar nonaktif. Belum ada bukti cacat yang membenarkan perubahan kode. Verifikasi pemulihan offline dan QA manual lain mengikuti [checklist rilis](qa/RELEASE_CHECKLIST.md). Produksi belum terverifikasi. Pengembangan CRM siap dimulai setelah persetujuan.

### 5.0 — Blueprint CRM
Tujuh [dokumen CRM](crm/PRD.md) selesai. Rencana memakai kembali targets, target_assignments dan activities dengan proteksi riwayat dan penyelesaian berbasis Activity. Belum ada implementasi atau migrasi. Sebelum 5.1, putuskan hak Customer, kontak wajib, deduplikasi dan sumber riwayat interaksi.

### 5.1 A — Database dan backend
Migrasi dua tabel, seeder mandiri, API pelanggan/kategori, arsip, validasi duplikat, audit dan logo privat tersedia. SQLite terisolasi lulus 4 tes/69 asersi. Migrasi dan seeder development belum dijalankan.

### 5.1 B — BFF dan frontend
Handler eksplisit, akses menu per peran, daftar, detail, formulir dan konfirmasi arsip tersedia. Cache TanStack Query dipisahkan per akun dan peran. TypeScript dan lint terarah lulus setelah impor tak terpakai dibersihkan.

### 5.1 C — Validasi terarah
PHP lint 12 berkas lulus. PHPUnit SQLite :memory: dengan pdo_sqlite diaktifkan untuk proses uji lulus 5 tes/88 asersi. Cakupan termasuk pemilik dan empat role, arsip, kategori, duplikasi, filter, audit, penolakan gambar palsu dan rollback berkas. TypeScript dan ESLint terarah lulus. Kontrak aktual di crm/API.md dan crm/DATABASE.md. Belum diuji di MySQL, browser atau build produksi. Setelah persetujuan, verifikasi backup dan migrasi 2026_12_23_000001_create_customer_tables di development. CustomerCategorySeeder opsional belum dijalankan di development. Uji manual navigasi, logo, konfirmasi duplikat dan arsip lintas peran.

### 5.1 — Migrasi development · 21 Desember 2026
Laragon lokal absensi-alego, MySQL 8.0.30. Backup privat %LOCALAPPDATA%\Alego\Backups\phase51-20261221-0325\backup.sql (54.200 byte) diverifikasi melalui SHA-256, DDL dan jumlah baris per tabel, tanpa uji pemulihan. Hanya 2026_12_23_000001_create_customer_tables diterapkan. CustomerCategorySeeder dua kali menghasilkan 9 kategori identik, 0 pelanggan. Indeks dan 4 FK RESTRICT terverifikasi. Seluruh 68 baris lama di 35 tabel cocok, 37 tabel akhir dan tanpa migrasi tertunda. MySQL sementara dihentikan kembali. QA UI manual tertunda.

### 5.2 A — Data dan backend
Migrasi pengembangan tertunda. Rancangan memakai ulang targets dan target_assignments, menambahkan target_categories, kode unik, relasi pelanggan, sampul privat, arsip dan revisi. Mutasi konsolidasi di ManageTargets tanpa rute DELETE. Berikutnya verifikasi migrasi dan keanggotaan di SQLite terisolasi.

### 5.2 B — Keanggotaan dan otorisasi
Keanggotaan otomatis Employee, akses lintas divisi, proteksi pembuat, penonaktifan dan pengaktifan ulang relasi, kontrol revisi dan arsip tersedia. Tiga uji awal SQLite lulus 72 asersi. Lanjutkan verifikasi data lama dan UI/BFF.

### 5.2 C — BFF dan frontend
Rute eksplisit, navigasi, kategori, kisi/daftar per pengguna, detail dan anggota tersedia. Pemilih pencarian bersama memakai kandidat Target terbatas. Tipe category_id dilengkapi sesuai respons. Berikutnya catat validasi akhir dan kontrak.

### 5.2 D — Validasi terarah
SQLite terisolasi lulus 4 tes/85 asersi termasuk migrasi data lama, akses Activity melalui keanggotaan, empat peran, proteksi pembuat, revisi usang dan rollback sampul. PHP lint 23 berkas, 8 tes frontend, TypeScript dan ESLint terarah lulus. Kontrak di docs/crm. Belum diuji di MySQL, browser atau build produksi. Migrasi 2026_12_25_000001_extend_targets_for_crm.php belum diterapkan di development. Verifikasi backup dan assignment lama setelah persetujuan. QA manual berikutnya mencakup kisi/daftar, pemilih anggota, akses sampul, arsip dan pemulihan. Phase 5.3 belum dimulai.

### 5.2 — Migrasi development · 21 Desember 2026
Laragon lokal absensi-alego MySQL 8.0.30. Backup privat %LOCALAPPDATA%\Alego\Backups\phase52-20261221-113029\backup.sql (59.469 byte, SHA-256 3d46160baf2b17784f6dffb4af618146f47decbb4aea8d274a12329f2613fa73). Pemulihan terisolasi 19552 cocok pada 37 tabel dan 78 baris. Target, assignment dan Activity lama kosong. Migrasi 2026_12_25_000001_extend_targets_for_crm lulus di salinan lalu diterapkan sendiri pada development batch 7. Akhir 38 tabel, tanpa pending. Semua baris lama termasuk autentikasi identik. FK, indeks unik dan kolom sesuai. Salinan mempertahankan indeks tunggal employee_id redundan, development memakai indeks gabungan berawalan employee_id untuk FK yang sama. Kedua layanan sementara dihentikan. QA UI manual tertunda.

### 5.3A A — Skema dan model
Migrasi 2026_12_26_000001_create_crm_tasks bergantung pada 5.2. Empat tabel baru dan activities.task_id opsional, FK restriktif, SoftDeletes. Belum diterapkan di development. Berikutnya siklus hidup dan izin.

### 5.3A B — Siklus hidup dan izin
Endpoint Laravel tercakup Target, otorisasi per operasi, label, penugasan, duplikasi dan konversi tersedia. Mutasi mengunci Target dan memeriksa revisi. Validasi berikutnya meliputi hak empat peran dan integritas relasi.

### 5.3A C — Progres, urutan dan Sampah
Perhitungan di Laravel, urutan per kelompok, penghapusan per batch dan pemulihan bersyarat tersedia. Bukti tidak dibuat oleh API tugas. Berikutnya jalankan pengujian SQLite dan MySQL terisolasi termasuk persaingan revisi.

### 5.3A D — Validasi backend
SQLite terisolasi lulus regresi Target 4 tes/85 asersi dan pengujian akhir Task 6 tes/156 asersi. MySQL 8.0.30 privat lulus 7 tes/216 asersi termasuk dua koneksi independen, penantian kunci dan penolakan revisi lama. Progres 42,5%, bukti lintas Target, 100% tanpa bukti, hierarki, urutan, Sampah, pemulihan, RBAC dan rollback audit diuji. PHP lint 19 berkas lulus. Instans MySQL QA dihentikan. Migrasi 2026_12_26_000001_create_crm_tasks tertunda di development. Bukti hanya fixture uji sampai 5.4. BFF dan antarmuka 5.3B belum dimulai.

### 5.3B A — Integrasi data Task
BFF eksplisit, kontrak, service, repository dan hook memakai revision Target serta cache per akun. DELETE dengan allowlist JSON meneruskan revision. Daftar datar dibaca sampai halaman terakhir dengan pemeriksaan revisi.
5.3B B — Tab daftar pada detail Target, grup status, baris anak, penambahan cepat, status, prioritas, tenggat dan pemicu pemilih anggota/label. Progres memakai nilai Laravel.
5.3B C — Drawer DialogFrame, checklist, konversi, duplikasi, penugasan, pembuatan dan pemilihan label, konfirmasi Sampah serta pemulihan. API belum menyediakan edit/hapus definisi label atau nama pelaku penghapusan.
5.3B D — TypeScript, ESLint terarah, 6 tes Node (task-workspace dan target-navigation) serta git diff --check lulus. Pemeriksaan invalidasi bersifat statis. Belum diuji di browser. Migrasi 2026_12_26_000001_create_crm_tasks masih menunggu izin. Setelah migrasi, periksa lintas akun, drawer, konversi, konflik revisi dan pemulihan batch. Pencatatan Activity menunggu 5.4.

### 5.3C — Label dan migrasi development · 21 Desember 2026
- PATCH dan DELETE definisi label per Target dengan revisi, audit transaksional, BFF, pemilih dan konfirmasi. Pembuat label/Target yang masih anggota serta Admin dan Super Admin berwenang. Tugas aktif dan Sampah tetap utuh.
- Laragon lokal absensi-alego 8.0.30. Backup privat %LOCALAPPDATA%\Alego\Backups\phase53c-20261221-1516\backup.sql, 58.787 byte, SHA-256 56248D05DB5CE225BE7F72F5343991D47A5702DE12C3D5E06FC5330F1C8D2318. Pemulihan dan migrasi pada instans terpisah 19554 lulus. Target batch 7 dilewati. Hanya 2026_12_26_000001_create_crm_tasks diterapkan (batch 8). Tanpa pending. Isi kolom lama cocok sebelum/sesudah, 33 entri kolom kunci sesuai. Kedua instans dihentikan.
- SQLite memori 2 tes/62 asersi, Node 6 tes, sintaks 5 PHP, TypeScript dan ESLint terarah lulus. Browser tidak diuji. QA manual setelah menyalakan MySQL lewat Laragon meliputi edit warna, pembatasan anggota dan hapus label lintas tugas.

### 5.4A A — Skema dan siklus Activity
Migrasi 2026_12_27_000001_extend_crm_activities disiapkan, belum diterapkan ke development. Relasi penugasan lama dipertahankan, penulis asli terpisah dari editor, arsip lunak dan revisi Target dalam transaksi. Berikutnya akses lampiran dan timeline.
5.4A B — Penyimpanan privat bersama dengan validasi WebP khusus Activity. Batas kumulatif lampiran, pembersihan rollback dan otorisasi melalui kueri visibilitas yang sama.
5.4A C — Timeline terfilter, penanda tindak lanjut WIB, complete_task melalui ManageTasks dan rekonsiliasi bukti aktif. Berikutnya verifikasi SQLite/MySQL terisolasi.
5.4A D — SQLite memori 8 tes CRM/200 asersi dan 2 tes lampiran izin/62 asersi. MySQL 8.0.30 privat 19553, 5 tes/141 asersi termasuk dua koneksi, kunci Target dan revisi usang. Instans dihentikan. Filter tanggal akhir inklusif diperbaiki, relasi lama lintas Target disaring. Sintaks 14 berkas PHP lulus. Migrasi 2026_12_27_000001_extend_crm_activities menunggu persetujuan development. BFF dan UI belum dikerjakan.

### 5.4B A — Integrasi Activity
BFF eksplisit per konteks, multipart dan streaming privat, tipe, service, repository serta hook per akun. Respons Laravel menambah creator terbatas dan read_only melalui eager loading tanpa perubahan skema.
5.4B B — Timeline bersama, halaman global, filter, paginasi, form WIB dan konfirmasi hapus. Konflik revisi dan hasil ambigu mengunci pengiriman ulang hingga daftar diperiksa.
5.4B C — Tab Target, detail pelanggan, drawer tugas/subtugas dan Sampah memakai timeline bersama. Lampiran privat, unggahan, pelepasan, URL lokal sementara dan complete_task terintegrasi.
5.4B D — Validasi selesai. Hasil sebelum interupsi: TypeScript, ESLint implementasi, 13 tes Node dan sintaks tiga PHP lulus. Pemulihan memverifikasi berkas A–C, ESLint tes Activity dan kontrak API/UI. Migrasi 5.4A masih menunggu izin. QA manual sesudah migrasi: akses lintas akun, lampiran privat, penyelesaian atomik dan pembukaan kembali tugas.

### 5.4C.1 — Stabilisasi runtime dan modal

- A. Suspense menaungi pembacaan pathname admin dan sidebar. Detail Customer dan Target memiliki loading lokal saat menunggu params.
- B. AccountContent dan pemeriksaan identitas mendahului kueri Activity. Kunci tetap per akun dan peran. Pemeriksaan baca saja menunjukkan migrasi extend_crm_activities sudah berjalan di batch 9.
- C. Customer dan Target memakai badan gulir terpisah dari header dan footer. ESLint awal bersih. Referensi panduan lint ditambahkan ke frontend_v2/AGENTS.md, tetapi docs/skills/nextjs-react-lint-fixes.md tidak ditemukan. Dokumentasi Next.js lokal diperiksa.
- D. TypeScript, ESLint terarah dan 15 tes Node lulus. QA manual tersisa untuk navigasi dinamis, sesi kedaluwarsa, pergantian akun, gulir, validasi dan fokus dialog bertingkat.

### 5.4C.2 — Audit Trail Operator

- A. Dua salinan token yang sudah dimuat menghasilkan dua auth.logout dalam reproduksi SQLite. Penghapusan kini dibatasi ke token akun dan hanya mencatat satu baris yang benar-benar terhapus. Satu login menghasilkan satu event. Tidak ada duplikasi login yang teramati. Riwayat dan sesi lain dipertahankan.
- B. Daftar izin mencakup CRM dan izin. Ringkasan event induk memuat perubahan anggota, penugasan, label, subtugas dan jumlah lampiran. Pembaruan tanpa perubahan bisnis tidak menambah audit pada jalur yang diperbaiki. API meneruskan ID numerik dan perubahan terpilih tanpa payload mentah.
- C. Filter aksi BFF dan UI, badge, detail kode dan perubahan. PHPUnit SQLite memori 17 tes/404 asersi, sintaks 14 berkas PHP, TypeScript dan ESLint terarah lulus. QA manual tersisa untuk tampilan, kombinasi filter, fokus dialog dan dua perangkat di MySQL. Tidak ada perubahan basis data development.

### 5.4C.3 — Tampilan Absensi dan Target

- A. Judul dan tab bergaris bawah untuk kedua peran, tanggal WIB karyawan di kartu hari ini, Catat Manual terpisah dari navigasi minggu dan Koreksi Absensi di kepala informasi.
- B. Header Target, pencarian, filter lipat dengan jumlah aktif, chip dan reset. Pemilih anggota, paginasi dan preferensi tampilan per akun tetap dipakai.
- C. Kartu dengan sampul ringkas dan ikon kategori. Tabel enam kolom dengan susunan responsif memakai kembali menu aksi, progres, anggota dan tenggat.
- D. TypeScript, ESLint tujuh berkas dan 36 tes Node lulus. QA manual belum dilakukan untuk tab sempit, fokus dialog koreksi, filter dan tabel di perangkat seluler.

### 5.4C.4 — Navigasi dan laporan harian

- A. Tab Absensi memakai ID semantik untuk key dan pilihan. Tombol Motion menerima satu elemen pembungkus ikon, label dan garis aktif. Verifikasi konsol masih manual.
- B. ReportSummary memakai section, grid, dan StatCard yang sama saat memuat dan setelah data tersedia. Skeleton mempertahankan ruang tanggal, batas pengiriman, ringkasan dan nilai KPI.
- C. Breadcrumb bersama diterapkan pada menu aktif semua peran. Detail memakai data yang tersedia dan tautan daftar dengan izin yang sama. Indikator operasional dan profil dasbor tetap tersedia.
- D. Catatan bersama memakai ikon, keadaan kosong ringkas dan formulir admin berlatar netral dengan label terhubung, fokus emerald dan status proses. Hak penulis dan akses baca karyawan tetap berlaku.
- E. TypeScript, ESLint 20 berkas, 39 tes frontend dan git diff --check lulus. QA manual tersisa untuk konsol dan tab Absensi, jarak KPI, navigasi detail panjang, fokus dialog serta catatan lintas peran.

### 5.5A — Ruang kerja tugas dan aktivitas

- A. Riwayat global /activities tersedia dari daftar dan detail Target. Entri sidebar dilepas. Rute, BFF dan timeline kontekstual dipertahankan.
- B. Detail Target membuka daftar tugas, progres dan anggota. Pencarian mencakup subtugas, filter prioritas dan penugasan serta urutan lokal. Tambah cepat mengikuti kontrak awal todo. Ringkasan, Aktivitas dan Sampah tetap tersedia.
- C. Drawer tugas dan subtugas memakai dua area gulir pada layar lebar dan satu di ponsel. Timeline tunggal beserta formulir dan lampiran tetap di drawer. Tombol kembali mengarah ke induk bila tersedia.
- D. Pemeriksaan akun mendahului kueri Target, pilihan dan tugas. Izin tulis memakai keanggotaan dan status arsip. Hasil pencarian terpisah dari hierarki untuk mutasi. Revisi, progres server dan cache per akun dipertahankan.
- E. Toolbar, grup berwarna, ikon, avatar dan gerak memakai pola bersama. Pintasan Aktivitas ponsel memindahkan fokus ke timeline. Panduan UI CRM diperbarui.
- F. TypeScript, ESLint 10 berkas, 18 tes Task/Activity/navigasi Target dan git diff --check lulus. QA manual tersisa untuk fokus dan gulir drawer, permintaan timeline, lampiran, konflik revisi, penyelesaian dan pembukaan kembali setelah bukti terakhir dihapus.

### Penyempurnaan alamat absensi · 27 Desember 2026
Nominatim menerima koordinat lima desimal, addressdetails=1 dan bahasa Indonesia. GPS asli tujuh desimal tetap tersimpan. Alamat terstruktur dideduplikasi, lalu display_name atau GPS sebagai cadangan. Riwayat pribadi dan watermark baru menampilkan alamat dengan atribusi OSM. Bukti lama tidak diubah. URL kosong menonaktifkan penyedia. Gunakan endpoint privat dan User-Agent aplikasi melalui variabel ATTENDANCE_NOMINATIM_URL dan ATTENDANCE_NOMINATIM_USER_AGENT yang sudah diteruskan Compose.
Empat tes Http::fake dan SQLite sementara (24 asersi), lint empat PHP, TypeScript dan ESLint terarah lulus. Tanpa migrasi, panggilan eksternal atau browser. Uji manual alamat dan watermark kedua aksi dengan data sintetis.
### 5.5A.1 A — Avatar CRM memakai jalur Employee, inisial dan memori kegagalan per URL selama halaman aktif.
5.5A.1 B — Ringkasan mempertahankan kode, header ringkas memakai pelanggan, tenggat, progres dan anggota. Tab dan tautan Semua Aktivitas diperbarui.
5.5A.1 C — Filter lipat dan hitungan aktif. Pencarian, urutan dan filter bertahan saat berganti tab Target.
5.5A.1 D — Baris berkolom, status dan prioritas interaktif, tenggat lewat dialog, bukti amber, tambah cepat saat diminta. Pembuatan hanya pada grup awal todo sesuai API.
5.5A.1 E — Drawer 60/40 dengan editor per bidang, properti interaktif, checklist, waktu relatif WIB dan formulir aktivitas langsung di bawah timeline.
5.5A.1 F — Akses dan bukti tetap mengikuti kontrak server. Revisi draf dipertahankan dan pesan kesalahan dipisahkan menurut aksi.
5.5A.1 G — Menu mengikuti titik pemicu dan preferensi gerak. Baris memakai pola transisi bersama.
5.5A.1 H — TypeScript, ESLint terarah dan 20 tes Task, Activity, navigasi serta avatar lulus. Cek manual tersisa untuk tata letak, fokus bertingkat, kegagalan gambar dan pengiriman lampiran.
5.5B.1 A — npm core 6.3.1, sortable 10.0.0, utilities 3.2.2. API move menerima tetangga, tetapi tipe Command baru membawa status. Tanpa agregat aktivitas dan lampiran.
5.5B.1 B — Board bawaan, preferensi lokal per akun dan Target, toolbar dan kueri tetap terpasang saat berpindah List/Board.
5.5B.1 C — Kolom status lipat, gulir horizontal dalam papan, skeleton dan kondisi kosong.
5.5B.1 D — Kartu tugas utama saja, urutan mengikuti hasil filter bersama, tenggat WIB dan progres server. Klik membuka drawer tunggal.
5.5B.1 E — Kontrol inline dan menu memakai izin serta mutasi List. Tambah cepat hanya di Belum Dimulai.
5.5B.1 F — Satu interval TanStack 30 detik selama List/Board terlihat. Tolak respons revisi lama dan segarkan ringkasan serta label bila revisi tertinggal.
5.5B.1 G — Indikator tab bergerak, stagger per kolom, tombol keyboard, fokus, reduced motion. Kartu bebas transformasi drag.
5.5B.1 H — TypeScript, ESLint terarah dan 23 tes lulus. Cek manual pergantian tampilan, gulir, fokus, polling dan drawer. Drag-and-drop belum dimulai.
5.5B.2 A — move sudah atomik dan terkunci per Target. Pembuatan aktivitas dengan complete_task perlu meneruskan tetangga agar tidak memakai dua mutasi.
5.5B.2 B — Aktivitas atomik menerima ID tetangga lewat BFF tugas. Posisi tetap untuk urutan identik, status induk turunan dilindungi. SQLite 5 tes, 138 asersi lulus.
5.5B.2 C — Konteks drag tunggal, sensor mouse, sentuh dan keyboard, droppable kolom kosong serta ID tugas stabil.
5.5B.2 D — Overlay seukuran kartu, garis sisip dan tujuan berwarna. Strategi tanpa pergeseran kartu menjaga pengukuran antarkolom.
5.5B.2 E — Drop ke Selesai memeriksa anak dan membuka form Aktivitas jika perlu. Tetangga dan revisi dipertahankan sampai kirim. Batal tidak menulis.
5.5B.2 F — Kueri dibatalkan sebelum pratinjau optimistis, rollback hanya pada snapshot yang sama, invalidasi setelah respons.
5.5B.2 G — Filter atau sortir hanya mengirim perpindahan status. Posisi manual memakai daftar penuh dan ID tetangga.
5.5B.2 H — Pengumuman Indonesia, panah dan Escape, kontrol non-drag terpisah, pemeriksaan akses dan revisi saat lepas. Uji perangkat langsung masih manual.
5.5B.2 I — 28 tes frontend dan 5 kasus PHPUnit SQLite lulus, termasuk uji ulang no-op tanpa audit tambahan. PHP lint, TypeScript dan ESLint lulus. Manual tersisa mouse, sentuh, keyboard, gulir, konflik dua akun dan jaringan lambat. Agregat jumlah aktivitas dan lampiran tetap tindak lanjut tanpa kueri per kartu.
5.5C A — List memakai kontrak move dan cache Board. Posisi relatif mengikuti parent_id dan status. Pratinjau after_id menjaga posisi saudara.
5.5C B — Pegangan GripVertical terpisah dari penyuntingan baris, mendukung fokus, sentuhan dan keyboard. Ruang pegangan tetap tersedia.
5.5C C — Grup kosong menerima tugas. Hover 400 ms membuka grup terlipat sementara, pembatalan memulihkan lipatan.
5.5C D — Urutan subtugas terbatas pada saudara berstatus sama. Ekspansi induk mengikuti ID meski pindah grup.
5.5C E — Form aktivitas atomik dan validasi induk dipakai dari kedua tampilan. Pembacaan aktif dibatalkan saat drag, polling dan rekonsiliasi tetap melalui useTasks.
5.5C F — Overlay baris putih, garis sisip emerald, grup aktif dan umpan balik penolakan. Opasitas 200 ms mengikuti reduced motion.
5.5C G — 31 tes frontend lulus. TypeScript dan ESLint berkas terdampak lulus setelah pemulihan konstanta filter dan warna status. Uji manual tersisa untuk perangkat sentuh, keyboard, lipatan grup, pembatalan modal dan sinkronisasi dua akun.
5.5D.1 A — run mengunci seluruh workspace sampai mutateAsync dan invalidasi selesai. save.isPending mematikan draggable. DragOverlay sudah tanpa animasi drop.
5.5D.1 B — Pratinjau posisi diterbitkan sinkron sebelum jaringan, tanpa debounce. Cakupan posisi tetap per induk dan status.
5.5D.1 C — Antrean menyimpan intent berurutan sementara dan memakai revisi hasil server. Pasangan tetangga dihitung ulang berdasarkan ID yang masih tersedia.
5.5D.1 D — Penolakan melepas satu intent, sisanya dihitung ulang. Konflik dan respons ambigu dibaca ulang tanpa mengirim ulang. Toast memberi tahu kegagalan.
5.5D.1 E — Antrean per instance akun/Target menahan polling dan fokus. Cache dikonfirmasi saat antrean kosong. Pembatalan saat unmount mengisolasi respons lama.
5.5D.1 F — Penyelesaian tanpa bukti membuka form segera. Hanya pengiriman atomik menunggu revisi antrean. Pembatalan tidak memindahkan tugas.
5.5D.1 G — Mengikuti pola tab Absensi 5.4C.4, tiap tombol Motion memiliki key semantik dan satu pembungkus ikon, teks serta garis aktif.
5.5D.1 H — 38 tes frontend lulus, termasuk 7 tes antrean dengan Promise terkendali. TypeScript dan ESLint terarah lulus. Antrean mengikuti akun, peran dan Target lintas tab. Manual tersisa drag cepat di jaringan lambat, fokus, pembatalan aktivitas, konflik dua akun dan konsol React. Latensi browser belum diukur.
5.5D.2 A — withCount Activity dan lampiran mengikuti forTaskTarget dan soft delete. Gunakan children_total dan children_completed yang sudah ada. SQLite 12 kueri untuk 1 maupun 20 tugas.
5.5D.2 B — Kontrak TypeScript menerima agregat opsional untuk cache lama. Jalur BFF eksplisit, salinan baris optimistis dan invalidasi Activity/Task sudah meneruskan data ini.
5.5D.2 C — Kartu menampilkan ikon dan hitungan positif, bukti dan progres terpisah. Tooltip gabungan di area seret mempertahankan aktivasi drag.
5.5D.2 D — List menggunakan metadata yang sama dengan Board tanpa kolom baru atau perubahan pegangan.
5.5D.2 E — Tenggat bersama untuk Board, List dan drawer memakai tanggal WIB, label aksesibel dan warna semantik. Satu timer per ruang kerja, sinkron ulang saat fokus.
5.5D.2 F — Overlay berbagi metadata. Tinggi menu dibatasi ruang layar, label panjang membungkus, area pencarian responsif dan skeleton disesuaikan.
5.5D.2 G — SQLite terisolasi 4 tes/120 asersi, 40 tes frontend termasuk antrean, PHP lint, TypeScript dan ESLint lulus. Manual tersisa tooltip, layar sempit, pergantian hari dan sinkronisasi setelah perubahan lampiran.
5.6A A — Keputusan Overview dicatat. Gunakan kembali visibilitas Target dan Activity, scope Employee lengkap serta progres Target. Follow-up saat ini hanya memiliki tanggal.
5.6A B — Periode WIB dan validasi filter terpusat. Employee terikat profil sendiri, interval kejadian memakai batas akhir eksklusif.
5.6A C — Snapshot tugas utama, status, tenggat, pelanggan dan Target. Persentase null bila kosong. Aktivitas memakai periode, follow-up mengikuti tanggal yang masih tercatat.
5.6A D — Tren kejadian dan penyelesaian, kategori pelanggan unik serta progres resmi per halaman Target. Distribusi status di overview.
5.6A E — Produktivitas teragregasi per penerima dan penulis, profil aktif lengkap, pengurutan allowlist dan pemutus seri ID.
5.6A F — Daftar tenggat hari ini sampai H+3, lewat tenggat dan aktivitas terbaru dipaginasi. Bidang respons dibatasi.
5.6A G — Tujuh operasi GET pada /api/crm/analytics, autentikasi Sanctum dan middleware role. Ranking serta distribusi pelanggan khusus admin.
5.6A H — SQLite, 1/7 Target, 1/13 tugas, 3/9 karyawan. Jumlah kueri overview 6/6, trends 3/3, targets 4/4 dan productivity 4/4.
5.6A I — 7 rute terverifikasi. PHPUnit SQLite 5 tes, 123 asersi, 6/10 = 60% dan satu tugas bersama tetap dihitung sekali. Sintaks 11 file lolos. Pint lolos untuk file baru dan interface Target, temuan gaya pada TargetRepository, RepositoryServiceProvider dan routes/api.php belum diformat massal. MySQL dan integrasi frontend belum diuji.

### UI-S1 — Fondasi shadcn dan waktu laporan
A. Audit — Next 16, React 19, Tailwind 4, Button khusus, Motion dan dialog native. Belum ada konfigurasi shadcn. Monitoring memotong submitted_at, sedangkan detail sudah memakai Intl. API model memberi offset, kueri monitoring membaca waktu SQL lokal. Portal bertumpuk perlu mengikuti dialog native.
B. Format laporan bersama memakai Intl id-ID h23 Asia/Jakarta untuk Employee dan admin, termasuk offset ISO, waktu SQL lokal dan nilai kosong. Serialisasi Laravel, BFF dan aturan tenggat tetap.
C. Konfigurasi manual shadcn new-york berbasis registry resmi dan Radix Dialog modular 1.3.8. clsx 2.1.1, tailwind-merge 3.7.3. Token lama text-muted dan Button dipertahankan.
D. Dialog Radix berportal, FormDialog lima ukuran, header/footer tetap, validasi native dan submit tertaut melalui useId. Konten saja yang bergulir.
E. Buat/edit Aktivitas dan penyelesaian atomik menggunakan FormDialog. Editor inline dan konfirmasi hapus tetap memakai jalur lama.
F. Inventaris komponen dan usulan UI-S2–S7 tercatat di DESIGN_SYSTEM.md. Migrasi lanjutan belum dimulai.
G–H. TypeScript dan ESLint terarah lulus. Node 44/44 lulus termasuk WIB dan kontrak statis dialog. Belum diuji di browser. Periksa fokus bertumpuk, Escape, scroll, validasi dan waktu lintas hari secara manual.

### UI-S2 — Kontrol formulir
A. Input dan Select masih kosong. Pertahankan ekspor kelas primary/secondary untuk Motion, ref React 19, event native, nilai kosong, FormData dan toggle sandi existing.
B–D. Primitif native bergaya shadcn memakai cn, token UI-S1 dan ref React 19. Button mendukung ukuran, varian dan loading. FormDialog mempertahankan kunci submit dan nama aksi.
E–F. Kontrol pada 14 konsumen termasuk pengaturan sandi, filter dan dialog CRM. Date/time, editor inline, file, multi-select dan drag dipertahankan. Select native tanpa portal.
G. TypeScript dan ESLint lulus. Node 47/47 termasuk UI-S1 dan render statis React UI-S2, peringatan MODULE_TYPELESS_PACKAGE_JSON. Belum menguji interaksi browser.
H. API komponen, cakupan migrasi dan risiko manual tercatat di DESIGN_SYSTEM.md. Tanpa dependensi baru. Berhenti sebelum UI-S3.

### UI-S2.1 — Registry resmi
A–B. Audit UI-S1/S2 dan 19 berkas UI. CLI shadcn 4.24.1 mengenali proyek. 14 sumber cocok dengan registry new-york-v4 sebelum adaptasi.
C–D. Primitif lowercase, CVA, radix-ui dan token Alego. Tiga rename case-only tercatat di indeks Git.
E–F. Dialog tetap memakai host native dan Motion. FormField dan NativeSelect menjaga kontrak lama. Checkbox dan Switch menggunakan event Radix.
G–H. TypeScript, ESLint terarah, 49 tes Node dan pemeriksaan 192 referensi UI lulus. Inventaris dan prosedur instalasi ada di DESIGN_SYSTEM.md. Interaksi browser, build Linux dan validasi perangkat masih manual.

### UI-S3 — Standardisasi overlay
A–B. Inventaris overlay dan pengecualian di DESIGN_SYSTEM.md. CLI resmi 4.24.1 menyediakan AlertDialog, Sheet, ScrollArea. Tanpa dependensi baru.
C–D. FormDialog dipertahankan, DetailDialog, ConfirmDialog, AppSheet dan ImagePreviewDialog ditambahkan. DialogFrame memakai Radix. Header, isi dan footer dipisahkan.
E–F. Migrasi master data, absensi, izin, koreksi, laporan, CRM, audit dan pengaturan. Drawer Tugas memakai Sheet dengan panel 60/40.
G–H. Fokus kembali, pembatasan Escape dan submit, scroll, area aman serta reduced motion. Drawer navigasi tetap native.
I–J. 67/67 tes Node terarah termasuk pengujian handler dengan mock, TypeScript dan 215 impor UI diperiksa. Selektor skrip browser diperbarui tanpa menjalankan browser. QA perangkat dan build belum dilakukan. Berhenti di UI-S3.

### UI-S4.1 — TanStack Table dan shadcn
A–B. Inventaris di DESIGN_SYSTEM.md. Table.tsx kosong diganti dengan table.tsx. Lima sumber registry diperiksa. React Table dan table-core 8.21.3.
C–F. DataTable generik, mode server/klien, pemetaan halaman, visibilitas, sort opsional, aksi, skeleton, kosong dan retry.
G–H. Karyawan dan Divisi memakai tabel bersama, kartu mobile dan gulir progresif. Navigasi halaman memakai ulang cache. Toolbar, kontrak API dan modul khusus tetap.
I–J. 22/22 tes Node, TypeScript dan 239 impor UI/tabel lolos. ESLint tanpa error, satu peringatan React Compiler untuk useReactTable. Dokumentasi diperbarui. QA manual mencakup pergantian mode gulir/halaman, pencarian, filter arsip, menu dan fokus dialog, layar sempit serta daftar UI-S3 yang tertunda. Browser dan build tidak dijalankan.

## 30 Desember 2026 — DOC-01 dan UI-HF-01

- A. Audit rute, use case, model, migrasi, layanan UI, tes dan deployment. PRD, EXTENSION_PLAN dan dokumen CRM memuat keputusan lintas fase yang tumpang tindih. Riwayat dipertahankan. Berikutnya indeks kanonis.
- B. Indeks, rujukan arsitektur, pengembangan, keputusan dan templat dibuat. Tautan modul menunggu C–J.
- C. Fondasi, status, istilah dan batas roadmap dicatat. Berikutnya spesifikasi modul.
- D. MOD-01–04 mencatat akun, RBAC, karyawan dan divisi. Pemetaan Admin lama belum diputuskan.
- E. MOD-05–06 mencakup versi pengaturan dan kalender. Penyedia libur belum diverifikasi atau dipanggil.
- F. MOD-07–09 mencakup batas malam, bukti koreksi dan transisi izin. Konflik tanggal tetap terbuka.
- G1. MOD-10 membedakan kirim dan edit. Berikutnya batas kinerja dan kategori.
- G2. MOD-11 tetap ON_HOLD dan MOD-12 mencatat transfer kategori. Berikutnya matriks bersama.
- H. Hak per aksi, waktu, berkas dan dependensi dicatat. Hak detail aktivitas Admin masih perlu klarifikasi.
- I. AGENTS.md dan DESIGN_SYSTEM.md mengatur shadcn resmi, pengecualian serta alur selektif. Berikutnya gap.
- J. GAP-01–12 dan risiko migrasi dipetakan. Audit UI-HF-01 menyusul.
- K. Audit UI-HF-01 menemukan host yang disimpan sekali dalam DialogContent, pemilih :modal tanpa guard dan risiko drawer tertutup saat breakpoint berubah. Belum ada reproduksi Safari.
- L. Portal Radix dilepas dari drawer. Hook fokus bersama menutup navigasi aktif, menyaring pemicu tidak tersedia. Fallback vh dan regresi handler ditambahkan. Validasi menyusul.
- M. DOC-01 dan UI-HF-01 selesai pada lingkup kode dan dokumen. Pemeriksaan 170 tautan lokal, 34 ID kebutuhan dan skenario, referensi modul, lima impor lokal, TypeScript, ESLint terarah, 21 tes Node UI dan git diff --check lulus. Tinjauan keputusan mempertahankan MOD-11 ON_HOLD. Safari macOS/iOS belum diuji, akar insiden belum terbukti. Lanjutkan QA_CHECKLIST.md di development sebelum menyatakan kompatibilitas.

## 31 Desember 2026 — DOC-02

- A. DOC-01 A–M, 12 modul, perubahan Git, pedoman UI dan riwayat CRM diperiksa. Rute 5.6A tersedia, rencana halaman khusus 5.6B bertentangan dengan arah dasbor. Berikutnya MOD-13–18.
- B. MOD-13 Pelanggan terdokumentasi. ManageCustomers memakai PLG- dengan ULID dan created_by untuk akses E.
- C. MOD-14 Target terdokumentasi. StoreTargetRequest menerima satu customer_id dan ManageTargets memeriksa created_by.
- D. MOD-15 Tugas dan subtugas terdokumentasi. ManageTasks menangani hierarki dan revisi.
- E. MOD-16 Aktivitas terdokumentasi. ActivityRequest mewajibkan title saat membuat dan memiliki sembilan jenis lama.
- F. MOD-17 Tindak lanjut terdokumentasi. ActivityRequest menerima follow_up_date dan follow_up_notes opsional.
- G. MOD-18 Analitik operasional CRM terdokumentasi. GetCrmAnalytics memuat tujuh operasi termasuk productivity.
- H. Tata kelola responsif dan editor bersama ditambahkan. Tidak ada instalasi atau implementasi UI.
- I. Indeks, roadmap, RBAC, dependensi dan aturan lintas modul diselaraskan. Hak setelah transfer dan pengecualian arsip belum diputuskan.
- J. GAP-13–18 memuat sumber, risiko serta urutan usulan. Pertahankan antrean 5.5 dan kontrak 5.6A. Berikutnya validasi dokumen.
- K. Validasi statis 75 dokumen, 313 tautan lokal termasuk 81 rujukan non-Markdown, 43 ID CRM, tujuh kontrak GET, dependensi dan git diff --check lulus. Tinjauan RBAC dan konflik mempertahankan pertanyaan NEEDS_CLARIFICATION serta MOD-11 ON_HOLD. Tes aplikasi, browser dan build tidak dijalankan. DOC-02 berakhir tanpa implementasi.

## 31 Desember 2026 — DOC-03

- A. Inventaris DOC-01–02 dan status Git dibandingkan. Lima berkas frontend berubah sebelum fase ini. Audit membaca rute, metadata instalasi, Compose dan scheduler. Berikutnya rekonsiliasi CRM.
- B. DOC-02.1 menyelesaikan transfer, capaian, tautan pelanggan, pemilik nonaktif, pembukaan anak dan penangguhan jadwal arsip. Pemulihan pelanggan setelah transfer masih terbuka.
- C. MOD-19 memisahkan empat cakupan peran dan alur checkout. Panel lintas modul masih target.
- D. MOD-20 memetakan penerima, waktu dan pengecualian notifikasi. Jam pengingat harian belum ditetapkan.
- E. Inventaris versi dan rancangan realtime, worker, Push serta PWA dicatat. Kapasitas VPS belum diukur.
- F. MOD-21 menetapkan Operator hanya baca, ekspor aman dan retensi otomatis. Identitas historis belum lengkap.
- G. MOD-22 memisahkan pratinjau dari ekspor lengkap. Legenda matriks belum ditemukan lengkap.
- H. MOD-23 mencatat avatar manual, proteksi sesi dan Push. Hubungan perangkat dan sesi lama belum terverifikasi.
- I. Hak, penerima, retensi dan dependensi diselaraskan. Koreksi laporan pada libur menggantikan rencana lama.
- J. Gap CRM, MOD-19–23 dan realtime serta urutan usulan dicatat. QA aplikasi dan Safari belum dijalankan.
- K. Validasi dokumentasi mencakup 84 berkas Markdown, 429 tautan lokal termasuk 112 rujukan non-Markdown, 23 modul dan 127 ID unik tanpa referensi putus. Rute DOC-03, RBAC, penerima, retensi dan status ditinjau. git diff --check lulus. Legenda matriks, cakupan riwayat ekspor dan kapasitas VPS masih terbuka. Tanpa tes aplikasi, browser, build atau deployment.

## 1 Januari 2027 — DOC-04

- A. Git bersih pada 6ee58bb. Inventaris 23 modul, checkpoint, versi, rute monitoring dan deployment diperiksa. MOD-24 lama untuk agenda bertabrakan dengan Application Usage. Pertahankan agenda tanpa nomor baru. Berikutnya DOC-03.1.
- B. Identitas historis tanpa rekayasa, kewajiban setelah check-in serta cakupan pencabutan sesi dipertegas. Integrasi lintas kanal masih gap.
- C. Progres utama, pemilik terakhir, legenda, privasi hasil serta kapasitas historis dicatat. Hak pemulihan sesudah transfer tetap terbuka.
- D. MOD-24 memisahkan presence dari absensi, membatasi telemetri dan pencabutan sesi individual.
- E. Error Logs mencakup sanitasi, pengelompokan dan penanganan tanpa mengubah kejadian asli.
- F. System Health dan maintenance manual ditambahkan. Ambang dan akses darurat masih memerlukan verifikasi.
- G. MOD-26 dan runbook menjabarkan hak unduh terenkripsi, verifikasi bertingkat, pemulihan serta sasaran yang belum teruji.
- H. MOD-27 membatasi akses Operator ke metadata, mengatur optimasi baru dan pemulihan privat.
- I. Matriks retensi dan siklus arsip dipisahkan dari rotasi backup. Tidak ada otorisasi penghapusan permanen bukti terlindungi.
- J. Kontrak monitoring aktual dan usulan dipisah. Batas kolektor, kunci, antrean, kapasitas bersama dan pemulihan darurat terdokumentasi.
- K. Penomoran 01–27, cakupan agenda tanpa nomor, RBAC, notifikasi, audit dan dependensi diselaraskan.
- L. Gap baru dan skenario QA teknis, integritas serta Safari ditulis. Skenario belum dijalankan.
- M. Validasi statis 92 dokumen Markdown termasuk DEPLOYMENT.md, 540 tautan lokal termasuk 130 rujukan non-Markdown, 27 modul dan 171 ID unik tanpa referensi putus. RBAC, privasi Operator, notifikasi, audit, retensi, kontrak dan pemisahan backup dari arsip ditinjau. git diff --check lulus. Hanya Markdown berubah. Tes runtime, Safari, backup, restore dan pemeriksaan VPS tidak dilakukan. Berhenti setelah DOC-04.

## 1 Januari 2027 — DOC-05A

- [Audit statis](development/IMPLEMENTATION_AUDIT.md) mencakup 27 modul, 114 FR/BR, 57 TC dan 35 gap. [Checkpoint A–R](development/DOC_05A_CHECKPOINT.md) mencatat baseline dan validasi dokumentasi.
- Verifikasi runtime, pemulihan data di lingkungan terisolasi dan keputusan bisnis masih terbuka. Pekerjaan berhenti di DOC-05A tanpa perubahan aplikasi.

## 1 Januari 2027 — DOC-05B

- [Roadmap induk](development/MASTER_ROADMAP.md) dan [jejak](development/PHASE_TRACEABILITY.md) menghubungkan 25 milestone dan 63 subfase dengan 114 kebutuhan, 57 TC dan 35 gap. Agenda tetap terpisah. MOD-11 ditahan.
- [Checkpoint](development/DOC_05B_CHECKPOINT.md) mencatat keputusan dan validasi. Hanya dokumentasi. Belum ada implementasi, latihan pemulihan atau verifikasi runtime. Berhenti setelah DOC-05B.


## 1 Januari 2027 — DOC-05C

[Checkpoint](development/DOC_05C_CHECKPOINT.md) mencatat tata kerja, keputusan restore pelanggan dan sesi absensi. [Posisi](development/CURRENT_PHASE.md) IMP-00A NOT_STARTED. Persiapan dokumentasi saja, verifikasi isolasi dan runtime belum dilakukan.

<a id="imp-00a"></a>

## IMP-00A — Baseline isolasi · NOT_STARTED · 1 Januari 2027 20.53 WIB

- [Kartu](development/IMPLEMENTATION_PHASES.md) I, MOD-26. Inventaris sebelum READY oleh Codex. Tanpa FR/BR atau TC langsung. GAP-26, BKP-BR-001 dan BKP-FR-003 tetap milik 00B.
- Awal upgrade-next-16.5.1 pada 76d136a. RTK Git status, log dan diff menunjukkan 22 Markdown berubah (+69/−51), 18 baru, staged kosong. Semua dipertahankan. Hanya PROGRESS dan [posisi](development/CURRENT_PHASE.md) diperbarui. Tanpa perubahan aplikasi, dependensi, migrasi atau akses DB dan produksi.
- Windows lokal, versi CLI PHP 8.3.35, Node 26.13.1, npm 11.20.0, MySQL client 8.0.30, Docker 29.3.1, Compose 5.1.1. Lockfile Laravel 12.77.0 dan Next 16.4.5. PowerShell dan CIM menunjukkan 12 CPU logis, RAM bebas 4,21 dari 15,25 Gio, D bebas 97,75 Gio. Sampel sesaat, puncak, I/O, PID dan margin Docker belum terukur.
- Hambatan awal. docker version tanpa konfigurasi pengguna pada dua pipe lokal docker_engine dan dockerDesktopLinuxEngine gagal karena pipe tidak ditemukan. com.docker.service berhenti. Tidak menyalakan stack yang mungkin memakai volume lama.
- docker-compose.yml mendefinisikan MySQL 8.4, volume mysql dan uploads serta jaringan outbound. Tidak ada bukti proyek uji khusus. backend/phpunit.xml mengomentari SQLite memori, php -m hanya menunjukkan pdo_mysql sebagai driver PDO. Tidak ada .env.testing atau cache konfigurasi standar. config/database.php menerima DB_URL. Target efektif belum diketahui, koneksi dihentikan sebelum dibuka.
- PHPUnit menetapkan mail array dan antrean sync. Ini belum membuktikan tujuan efektif. Pencarian pengirim di backend/app dan Push di TypeScript frontend_v2 belum menemukan penampung Push. Tidak membuka berkas rahasia atau mengirim pesan.
- L1 dokumentasi dan pemeriksaan I. Statis PASS untuk tautan, ID dan git diff --check. Otomatis NOT_VERIFIED karena isolasi belum terbukti. Browser dan fisik N/A tanpa UI. Staging dan produksi NOT_VERIFIED di luar lingkup. Tidak ada regresi baru teramati pada dokumentasi. RTK 1.3.0 di luar sandbox setelah akses ditolak, gain global 6,1 ribu token (5,3 %). PowerShell native untuk metadata, XML dan tautan, Docker langsung untuk diagnostik lokal.
- [ ] Pemilik lingkungan lokal menyediakan engine dan proyek uji tersendiri. Cocokkan ulang Git dan [strategi isolasi](development/RELEASE_STRATEGY.md), buktikan DSN efektif, volume, jaringan, storage, identitas, cookie, callback, antrean dan rahasia terpisah tanpa mencatat nilai.
- [ ] Verifikasi blokir keluar, penampung email dan Push sintetis, kapasitas, health, retry serta pelepasan koneksi uji. Bila ragu putuskan koneksi. Lanjutkan hanya 00A setelah prasyarat tersedia. 00B belum dimulai.

<a id="imp-00a-runtime"></a>

## IMP-00A — Baseline isolasi · COMPLETED · 1 Januari 2027 21.37 WIB

- Lanjutan [baseline](#imp-00a) di upgrade-next-16.5.1, HEAD aea5346 sesudah 76d136a. Status awal bersih termasuk staged. Dokumentasi sebelumnya sudah masuk HEAD. Perubahan terbatas pada [Compose testing](../docker/compose.testing.yml), PROGRESS dan [posisi](development/CURRENT_PHASE.md). Tidak ada perubahan aplikasi, dependensi, deployment, migrasi atau akses DB existing.
- [Kartu I](development/IMPLEMENTATION_PHASES.md) MOD-26 lulus lokal. Tidak ada TC atau FR/BR langsung. Bukti pemisahan mendukung 00B saja. GAP-26, BKP-BR-001 dan BKP-FR-003 belum ditutup.
- Hambatan Docker lama teratasi. Engine desktop-linux 29.3.1, Compose 5.1.1, 12 CPU, 7,382 GiB. Sampel docker stats MySQL 0,87 % CPU, 425,3 MiB, 37 PID, I/O blok 38,3/16,6 MB. Tidak mengukur puncak produksi.
- [QA absensi](qa/ATTENDANCE_QA.md) dan [QA backend](qa/COMPREHENSIVE_BACKEND_QA.md) memakai listener 19361. Tidak ada instance QA aktif pada port tersebut. Bind percobaan berhasil. AttendanceTest mengharuskan nama acak dan migrasi. Pertahankan port internal dan eksternal, jangan pakai skema ini untuk suite itu. SQLite PDO tetap tidak tersedia.
- PowerShell memakai `docker --context desktop-linux compose --env-file NUL -p alego-testing -f docker/compose.testing.yml` dengan `config --quiet` dan `up -d --wait db`. Dua kredensial acak independen 32 byte dibuat sekali di %LOCALAPPDATA%/alego-testing di luar repo dan dipasang melalui secrets. Jangan timpa saat volume masih digunakan. Tanpa pembacaan .env aplikasi.
- Percobaan baru dengan jaringan internal gagal menerbitkan port. Container QA dibuat ulang memakai bridge alego-testing_loopback, jaringan awal alego-testing_default kosong dipertahankan. docker inspect, network inspect, volume inspect dan ps menunjukkan satu anggota, satu jaringan, proyek alego-testing, satu pemakai volume alego-testing_mysql di /var/lib/mysql milik mysql:mysql. Hanya 127.0.0.1:19361 diterbitkan. alego-testing-db-1 healthy, lima layanan existing tetap aktif.
- Statis PASS untuk Compose, ID, tautan dan git diff --check. XML PHPUnit tanpa override DB aktif. Tidak ada .env.testing, cache konfigurasi atau override proses terkait. Otomatis PASS melalui probe PHP CLI sementara dengan autoload dan bootstrap Laravel, tanpa PHPUnit. Set variabel hanya untuk proses, direktori environment kosong baru, kunci sementara, cookie alego_testing. Periksa testing, mysql, host, port, akun dan skema sebelum koneksi. URL, socket dan pemisahan read/write tidak aktif.
- SELECT DATABASE(), CURRENT_USER(), @@hostname, @@server_uuid, @@port dan VERSION() cocok dua kali setelah purge dan koneksi ulang dengan hostname Docker dan UUID dari auto.cnf volume QA. MySQL 8.4.13, database dan akun alego_testing. SHOW DATABASES hanya skema uji dan sistem, SHOW TABLES kosong. Koneksi dilepas kembali.
- Disk local dan public di %LOCALAPPDATA%/alego-testing/run-<acak>/storage/app/{private,public} lulus tulis, baca dan hapus probe sintetis setelah membetulkan pembanding separator Windows. Cache dan sesi array, antrean sync dengan Queue::fake menangkap job. Mail array menangkap satu email. Notification::fake menangkap satu notifikasi kanal mail dan webpush sebelum pengiriman. Http::preventStrayRequests dan fake API .invalid aktif. AttendanceGeocoder tanpa URL menghasilkan null dengan nol request. Pembatasan ini berlaku pada proses Laravel tersebut, bridge tidak memblokir semua koneksi keluar.
- QA manual lokal selesai melalui inspeksi hasil di atas. Browser dan fisik N/A tanpa UI. Staging dan produksi NOT_VERIFIED. Tidak menjalankan suite bisnis, backup atau restore. RTK 1.3.0 global 6,1 ribu token (5,3 %). Native untuk Docker, PowerShell, XML dan probe PHP agar hasil lengkap.
- Handoff tanpa blocker 00A. Biarkan DB testing aktif. Pada sesi berikut cocokkan ulang Git, proyek, volume, port dan identitas sebelum penggunaan. Terapkan ulang isolasi proses, storage dan fake di atas, putuskan koneksi jika berbeda. [IMP-00B](development/IMPLEMENTATION_PHASES.md) hanya atas permintaan baru.

<a id="imp-00b-local"></a>

## IMP-00B — Bukti dapat pulih · COMPLETED · 1 Januari 2027 22.05 WIB

- upgrade-next-16.5.1 di aea5346. Hasil 00A pada PROGRESS, CURRENT_PHASE dan Compose testing dipertahankan. Perubahan hanya checkpoint, [posisi](development/CURRENT_PHASE.md) serta [jejak](development/PHASE_TRACEABILITY.md). [Kartu I](development/IMPLEMENTATION_PHASES.md) MOD-26, GAP-26, BKP-BR-001 dan BKP-FR-003. Tanpa TC langsung. Tidak mengubah aplikasi, dependensi, skema existing atau deployment.
- Codex menjalankan [runbook](architecture/RECOVERY.md) secara lokal dengan Docker desktop-linux, mysql:8.4 versi 8.4.13. Tidak memakai database 00A maupun layanan aplikasi. Dua instance khusus dengan network none, skip_networking, tanpa port 19362, datadir tmpfs terpisah dan akun qa per instance melalui socket. Tidak ada worker, scheduler atau pengiriman eksternal.
- Sebelum seed dan impor, cocokkan ID container penuh, label alego.imp00b, tmpfs, jaringan, hostname SQL, versi, akun, DATABASE() imp00b, UUID SQL dengan auto.cnf dan SHOW TABLES kosong. Sumber alego-imp00b-source-2203 UUID 6e710fcb-05f4-11f2-beb6-557f7f01869e. Tujuan akhir alego-imp00b-restore-2206 UUID ac474122-05f4-11f2-9300-484da96b193e. Tidak ada restore ke sumber.
- Fixture SQL terbatas meniru [koreksi](../backend/database/migrations/2026_12_24_000001_create_attendance_corrections.php) dengan tabel induk minimal. Satu baris sintetis masing-masing users, employees, attendances dan attendance_corrections. Tanpa migrasi aplikasi. Hentikan penulisan selama snapshot. Gunakan mysqldump --single-transaction --triggers --order-by-primary --hex-blob --skip-comments --no-tablespaces --set-gtid-purged=OFF --skip-add-drop-table. SQL UTF-8 LF 6.670 byte.
- Level 1 PASS. ZIP 5.769 byte berisi tepat dump.sql, evidence.bin dan document.txt. Daftar izin mengecualikan penanda staging, backup rekursif, cache, log, sementara dan ekspor kedaluwarsa. AES-256-GCM .NET dengan kunci acak sekali pakai di memori, nonce 12 byte dan tag 16 byte. Arsip 5.797 byte dibaca kembali dengan SHA-256 09160508E3B530D2B6D55057EC7AE3C8DF453CE93FB59A7A8EBA992FD75203C9. Backup 189 ms.
- Level 2 PASS. Kunci salah dan salinan rusak satu bit ditolak AuthenticationTagMismatchException sebelum ekstraksi. Arsip asli tetap dapat didekripsi. Periksa daftar entri dan hash tiap berkas sebelum memasukkan SQL lewat mysql pada tujuan kosong. Jika gagal, tahan hasil terpisah, pertahankan sumber serta arsip sah, periksa kunci atau ulangi dari salinan terverifikasi ke tujuan baru.
- Level 3 PASS. Dekripsi hingga impor 194 ms tanpa provisioning atau verifikasi pascaimpor. Dump sumber, SQL yang diekstrak dan dump ulang hasil restore identik sebelum dan sesudah uji trigger serta FK, SHA-256 E7E0FE99D4B4F266976CE230523269F9EBB20121F03EEA2F277F44832EB855C2. Empat tabel, empat baris, sembilan indeks, empat FK dan dua trigger. JOIN mencocokkan aktor, karyawan, absensi, versi serta kedua nama bukti. SHA-256 sumber dan hasil sama untuk evidence.bin 4.096 byte (A3562894…7D9BBE9C) dan document.txt 6 byte (38EB1E71…3FFE123C).
- protect_correction_update dan protect_correction_delete menolak UPDATE dan DELETE dengan 1644/45000 Immutable correction. FK yatim ditolak 1452. Pada tujuan awal restore-2203, duplikat ditolak 1062 tetapi AUTO_INCREMENT maju dari 5 ke 10 walau transaksi gagal. Hanya penghitung berbeda. Pisahkan uji duplikat dari pembandingan akhir. Latihan diulang penuh ke restore-2206, tanpa menormalkan perbedaan dump.
- Resource latihan berawalan alego-imp00b- dan berlabel. Percobaan CLI awal gagal parsing sebelum startup. Pasangan source/restore-2201 dihentikan sebelum seed (exit 137, OOMKilled false), diganti instance tanpa binlog agar akun terbatas dapat membuat trigger. Source/restore-2203 dan restore-2206 berhenti exit 0. Lima container tetap ada, tmpfs sudah lepas. Enam layanan sebelumnya tetap aktif. Folder sintetis %TEMP%/alego-imp00b-35384767 dan alego-imp00b-c19b9e0a terpisah dari aplikasi. Kunci tidak disimpan, arsip latihan tidak untuk penggunaan ulang.
- Statis PASS tautan, ID dan git diff --check. Otomatis PASS untuk probe infrastruktur sementara dan QA manual melalui inspeksi hasil. PowerShell, Docker dan MySQL native untuk aliran data serta diagnostik lengkap. RTK Git digunakan, gain global 6,1 ribu token (5,3 %). Browser dan perangkat N/A. Staging dan produksi NOT_VERIFIED. Tidak mengukur RPO/RTO produksi, persistensi kunci, jadwal, Drive atau seluruh skema. [Integrasi MOD-26](modules/26-backup-recovery/README.md) tetap terbuka.
- Handoff tanpa blocker 00B. Usulan IMP-01A menunggu permintaan baru. PHPUnit tidak dijalankan. Sebelum regresi perlukan isolasi otomatis per proses untuk DB, storage dan layanan eksternal termasuk worker, lalu buktikan konfigurasi efektif sebelum menulis.

<a id="imp-01a-identity"></a>

## IMP-01A — Identitas akun · COMPLETED · 1 Januari 2027 22.51 WIB

- upgrade-next-16.5.1 di 165e0ad, status awal bersih termasuk staged. Checkpoint 00A/B dipertahankan. [Kartu B/D](development/IMPLEMENTATION_PHASES.md), MOD-01 dan MOD-03, AUTH-FR-001, GAP-01. AUTH-TC-001 bersinggungan dengan bootstrap, cakupan penuh tetap pada 01B. Tanpa UI, perubahan dependensi, deployment atau operasi Git tulis.
- Existing. Akun dapat berdiri sendiri karena FK unik ada di employees.user_id. Pembuatan A sebelumnya selalu membuat profil dan kode E. Login sandi memilih kecocokan pertama. PHPUnit belum membatasi bootstrap serta worker, pdo_sqlite tersedia sebagai DLL tetapi tidak aktif secara default. Sebelum perubahan bisnis, 21 tes SQLite lulus, 4 khusus MySQL dilewati.
- Implementasi. StoreEmployeeUseCase memakai transaksi registrasi, audit dan izin yang ada untuk A tanpa profil. EmployeeRepository, ManageAccounts dan UpdateEmployeeRequest membatasi operasi profil pada E. User menolak kesiapan peran tak dikenal. AuthRepository menahan email ambigu dan menyembunyikan relasi administratif lama. IdentityMode, GoogleController, bootstrap SA, empat peran dan jalur login lama tetap berlaku. [Kontrak](API.md#imp-01a) dan [arsitektur](architecture/AUTHENTICATION.md) diperbarui.
- Dampak. Tidak perlu migrasi atau backfill otomatis. Sebelum rilis inventarisasi duplikasi email ternormalisasi, E tanpa profil lengkap, A berarsip dan referensi lama dengan akses berizin. Tahan konflik, jangan isi histori fiktif. Rollback kode harus tetap mengenali A tanpa Employee dan tidak menebak relasi. Tidak mengakses data development atau produksi.
- Isolasi otomatis terbatas pada [IdentityTestCase](../backend/tests/IdentityTestCase.php), [bootstrap](../backend/tests/Support/IdentityEnvironment.php), AccountTest, GoogleTest dan dua worker. Direktori env dan storage sementara unik per proses, cache konfigurasi ditolak, satu koneksi, cache dan sesi array, Mail, Notification dan Queue fake, geocoder mati, HTTP tak terdaftar diblokir. SQLite memori memeriksa PRAGMA sebelum migrasi. Override DB_URL dan DB_DATABASE sintetis tidak mengalihkan tes. Uji negatif flag MySQL tanpa UUID dengan URL tidak sah gagal sebelum koneksi seperti diharapkan.
- L2 otomatis PASS. Dari backend jalankan `php -d extension=pdo_sqlite vendor/bin/phpunit --no-coverage --do-not-cache-result tests/Feature/AccountTest.php tests/Feature/GoogleTest.php`. Hasil akhir 24 lulus, 418 assertion, 4 khusus MySQL dilewati. Jalur MySQL terpisah memakai filter `concurrent|race_mysql|linked_administrative|ambiguous_email|integrated_accounts` pada kedua kelas, 7 lulus, 144 assertion termasuk 4 konkurensi. Ada 3 skenario tumpang tindih. Jumlah assertion berubah karena pemeriksaan isolasi pindah ke bootstrap bersama yang melempar pengecualian sebelum migrasi.
- MySQL 8.4.13 khusus di 127.0.0.1:19363 karena 19361 digunakan 00A. Container alego-imp01a-acea5ecb7007 dan alego-imp01a-7056ae60af39 berlabel alego.imp01a berhenti exit 0, tmpfs dilepas. Untuk uji ulang gunakan skema kosong alego_attendance_test_ diikuti 12 heksadesimal, akun QA khusus, APP_ENV testing, ALEGO_TEST_MYSQL=1. Sebelum migrasi cocokkan binding, hostname, pengguna, skema kosong, versi dan UUID dengan auto.cnf instance khusus. Berikan UUID terverifikasi lewat ALEGO_TEST_MYSQL_UUID. Induk dan worker memeriksa UUID, DB, port serta versi. Jangan gunakan DB 00A atau menjalankan suite lain dengan asumsi isolasi yang sama.
- QA hasil lokal PASS. Login ulang A/O bertaut Google, ID dan subject tetap, profil lama tersimpan, A berarsip ditahan, E lengkap dan tidak lengkap, penolakan promosi lewat edit, email ambigu, otorisasi negatif, bootstrap serta konflik konkurensi. Promosi ditolak sehingga login paralel dengan identitas sah semula tetap boleh. Tidak ada kegagalan baru tersisa pada tes terarah. Statis PASS php -l 12 berkas, tautan delta dan git diff --check. RTK Git dan pencarian, gain global 10,6 ribu token (8,4 %). Native PowerShell, PHP dan Docker untuk flag ekstensi, status proses serta pemeriksaan isolasi.
- Browser dan perangkat N/A untuk kartu B/D. BFF diperiksa statis. Staging, produksi dan data historis nyata NOT_VERIFIED. Frontend masih mengetik respons pembuatan sebagai Employee dan menawarkan A pada formulir lama. Mutasi memakai invalidasi cache. A baru tidak tampil di daftar E. Saat integrasi 01D uji pengelolaan A/O, penanganan respons tanpa ID profil serta sandi dan pemulihan E/O. [Posisi](development/CURRENT_PHASE.md) berhenti di 01A. Satu usulan berikut IMP-01B, belum dimulai.

<a id="imp-01b-lifecycle"></a>

## IMP-01B — Proteksi siklus akun · COMPLETED · 1 Januari 2027 22.59 WIB

- upgrade-next-16.5.1 di 71953ff, status awal bersih termasuk staged. [Kartu B/D](development/IMPLEMENTATION_PHASES.md), AUTH-BR-001, GAP-01, MOD-01 dan 23. AUTH-TC-001 menyumbang skenario terkait, koordinator tetap IMP-01C. Checkpoint 01A dipertahankan.
- Existing. Seeder mengunci account_locks dan ManageAccounts mencabut token saat status berubah. Tidak ada indeks SA tunggal. Beberapa tes membentuk dua SA dan beberapa mode lama belum memeriksa status di IdentityMode.
- Perubahan. [Migrasi users](architecture/DATABASE.md) menahan konflik lama dan melindungi SA dengan indeks serta trigger. Pemeriksaan status untuk Sanctum dan ApplicationSessions disatukan di IdentityMode. AccountTest, GoogleTest dan account-worker kini memakai satu SA sah serta menguji konflik nyata. Tidak ada perubahan frontend, API, dependensi, data existing atau deployment.
- L2 · Codex memeriksa ulang bootstrap IdentityEnvironment, phpunit.xml dan konfigurasi tanpa cache. SQLite memori dengan override DB sintetis, direktori sementara unik, layanan tiruan dan HTTP dibatasi. Dari backend jalankan php -d extension=pdo_sqlite vendor/bin/phpunit --no-coverage --do-not-cache-result tests/Feature/AccountTest.php tests/Feature/GoogleTest.php. Hasil 27 lulus, 448 assertion, 4 khusus MySQL dilewati. Simulasi skema lama dengan down dan up hanya di memori. Tanpa SA atau dua SA ditolak tanpa mengubah akun, SA lama nonaktif dapat dipulihkan.
- MySQL 8.4.13 di 127.0.0.1:19363, tmpfs, tanpa binlog. Tiap kelompok memakai skema sintetis kosong baru. Cocokkan label, binding, hostname, UUID dengan auto.cnf, versi, akun, port dan skema sebelum migrasi. Induk dan worker memeriksa tujuan ulang sesuai [isolasi 01A](#imp-01a-identity). Jangan gabungkan fixture pembuat SA independen dalam satu skema. DB 19361 tidak digunakan.
- Lima kelompok filter PHPUnit berturut-turut memakai container alego-imp01b- dengan akhiran af451eee7661 (concurrent_super_admins, concurrent_integrated_creation, linked_administrative, ambiguous_email), c2bd64fb2eb0 (super_admin_cannot, deactivation_revokes), 8c82ef99dc74 (concurrent_binding), 156ea4d16fa4 (race_mysql) dan 85246d1ff6eb (integrated_accounts). Total 9 lulus, 171 assertion termasuk empat konkurensi dan lima tumpang tindih SQLite. Setelah PHPUnit selesai, docker stop menghentikan semuanya. Empat pertama exit 137, terakhir 0, semuanya OOMKilled false. Tidak ada penghapusan resource.
- Otomatis PASS. Dua insert paralel menghasilkan satu SA aktif dan satu konflik unik. Penurunan peran, promosi kedua, nonaktif dan hapus ditolak. Dua sesi E beserta bearer lama ditolak setelah nonaktif, profil dan audit tetap ada. Token akun nonaktif tanpa pencabutan juga ditolak. Regresi bootstrap, Google, login ambigu, hak dan histori 01A lulus. Statis PASS php -l enam berkas, tautan delta dan git diff --check. RTK Git dan pencarian, gain global 10,6 ribu token (8,4 %). PHP, PowerShell dan Docker native untuk ekstensi, isolasi dan diagnostik.
- QA lokal selesai melalui pemeriksaan hasil. Browser dan perangkat N/A untuk B/D. Staging, produksi, hak trigger dengan binlog aktif dan data historis nyata NOT_VERIFIED. Migrasi manual wajib sebelum perlindungan SQL efektif. Bekukan pembuatan dan perubahan akun bila gagal. Pencabutan lintas kanal tetap 02B. Tidak ada blocker lokal. [Posisi](development/CURRENT_PHASE.md) berhenti pada 01B. Usulan IMP-02A Batas izin awal, belum dimulai.

<a id="imp-02a-recovery"></a>

## IMP-02A — Pemulihan sesi · IN_PROGRESS · 2 Januari 2027 06.26 WIB

- upgrade-next-16.5.1 di 2206c08. Posisi sebelumnya 01B selesai. Status, diff dan staged dibandingkan dengan awal 02A yang bersih. Ada 35 berkas terlacak berubah (+206/−97), staged kosong, tanpa berkas baru. Daftar 14 backend dan 21 frontend sesuai jejak sesi 02A. Tidak ada perubahan terpisah yang dapat diidentifikasi sebagai pekerjaan pengguna. Pertahankan semuanya.
- RBAC-FR-001, RBAC-BR-001, GAP-02. Rute, pemilik dan anggota CRM, pembatasan koreksi serta izin, navigasi, aksi dan BFF sudah diubah. Bukti terminal sebelumnya mencatat 39 tes RBAC SQLite lulus (923 assertion, dua khusus MySQL dilewati), 27 regresi identitas lulus (448 assertion, empat khusus MySQL dilewati), 41 Node lulus, tsc dan ESLint keluar 0 sebelum perubahan tes navigasi terakhir. Browser belum diuji.
- Sisa pemeriksaan batas penerima, konsistensi tindakan, lint final, diff dan sinkronisasi dokumentasi. Gunakan isolasi SQLite yang terverifikasi, jangan jalankan migrasi ke DB existing.

### Lanjutan IMP-02A · 2 Januari 2027 06.29 WIB

- Pemeriksaan penerima baru menolak Admin berprofil lama, E arsip dan anggota yang kemudian diarsipkan. Periksa flag can_record_activity pada detail pelanggan berelasi dan tidak berelasi. Empat tes TaskWorkflow terarah lulus 109 assertion pada SQLite memori setelah pemeriksaan isolasi. Tidak ada operasi MySQL.
- Validasi BFF diperluas untuk foto, absensi pribadi, laporan, audit dan restore pelanggan. Pemeriksaan JWT ganda di pembungkus koreksi dan izin dihapus, pemeriksaan sesi tetap di BFF bersama. Empat tes navigasi dan jadwal lulus serta tsc --noEmit --incremental false keluar 0. Penutupan menunggu ESLint, php -l, diff dan dokumen.

<a id="imp-02a-final"></a>

## IMP-02A — Batas izin awal · COMPLETED · 2 Januari 2027 06.30 WIB

- [Rekonstruksi](#imp-02a-recovery) dari upgrade-next-16.5.1 di 2206c08. Seluruh perubahan awal dipertahankan. [Kartu B/F](development/IMPLEMENTATION_PHASES.md), RBAC-FR-001, RBAC-BR-001, RBAC-TC-001 dan GAP-02. Tanpa migrasi baru, dependensi, deploy atau perubahan DB existing. Migrasi 01B masih manual.
- Existing. SA bisa menulis CRM, koreksi dan izin. A tidak mendapat menu jadwal. Aksi tugas dan aktivitas belum seragam. Penanganan di routes/api.php, Customer, CustomerController, ActivityRepository dan Use Case CRM. Pembatasan UI dan BFF di navigation, pembungkus API serta fitur pelanggan, target, tugas, aktivitas, izin, absensi dan jadwal. Tidak mengubah cache per akun, optimisme CRM, bootstrap, sesi atau desain.
- [Keputusan per peran](modules/02-roles-permissions/README.md). O hanya pada fungsi teknis dan akun sendiri. A mengelola jadwal dan operasi, tanpa menjadi penerima atau mengubah karya E. SA tetap memantau serta mengelola jadwal. E dibatasi pada foto sendiri dan objek berelasi. Direktori pelanggan tetap terbaca. Tidak menafsirkan pembuat sebagai hak restore pelanggan. [Kontrak](API.md#imp-02a) dan [sisa integrasi](development/IMPLEMENTATION_GAPS.md) dicatat.
- L2 lokal PASS. Saat pemulihan tidak ada cache konfigurasi atau override proses terdeteksi. Bootstrap TestCase dengan ALEGO_TEST_SQLITE=1 dan php -d extension=pdo_sqlite menggunakan IdentityEnvironment, env dan storage sementara, fake layanan, pemeriksaan PRAGMA dan satu koneksi memori meski override DB sintetis diberikan. Skema memuat migrasi 01B. Port 19361 tidak digunakan.
- Bukti terminal sebelum sesi terputus. PHPUnit terarah CustomerTest, TargetManagementTest, TaskWorkflowTest, WorkScheduleTest serta filter AttendanceTest dan DailyReportTest lulus 39 tes, 923 assertion. Dua kasus konkurensi MySQL dilewati. AccountTest dan GoogleTest lulus 27 tes, 448 assertion, empat khusus MySQL dilewati. Node lulus 41 tes navigasi, jadwal, aktivitas dan tugas termasuk perpindahan optimistis. Peringatan MODULE_TYPELESS_PACKAGE_JSON tanpa kegagalan.
- Setelah pemulihan. Empat tes TaskWorkflowTest lulus 109 assertion, termasuk satu kasus penerima baru dan tiga pengulangan. Empat tes Node navigasi dan jadwal lulus ulang. Jangan jumlahkan pengulangan. php -l untuk 14 berkas, tsc --noEmit --incremental false, ESLint 22 berkas dan git diff --check lulus. RTK 1.3.0 Git dan pencarian, gain global 12,1 ribu token (8,8 %). Native PHP, Node, tsc, ESLint dan PowerShell untuk pemilihan tes, status dan diagnostik lengkap.
- Browser, Safari, perangkat, staging dan produksi NOT_VERIFIED. QA integrasi yang disarankan sebelum rilis mencakup menu jadwal A, aksi baca SA, URL privat lintas akun, penolakan O, drag dan rollback tugas setelah izin berubah. Tidak ada blocker untuk batas awal. [Posisi](development/CURRENT_PHASE.md) berhenti di 02A. Usulan IMP-03A menunggu instruksi.

<a id="imp-03a-a"></a>

## IMP-03A — Identitas saat kejadian · IN_PROGRESS · 2 Januari 2027 06.42 WIB

- A · upgrade-next-16.5.1 di aab7a8b, status dan staged awal bersih. IMP-02A selesai. AUD-FR-002, AUD-BR-002, AUD-BR-003, GAP-21 dan GAP-031A. Kartu B/D dan validasi L2. TC audit lengkap tetap di 03C.
- ActivityLogService menyimpan atribut dan agen mentah. AuditRepository menautkan users kini termasuk fallback lewat subjek. FK user_id menjadi null saat akun dihapus. ListAudit sudah membatasi ringkasan. Pertahankan FK serta kontrak, tambahkan snapshot independen tanpa backfill. Lanjutkan penulis, pembaca dan migrasi sebelum tes terisolasi.

- B · Penulis ActivityLogService dan pembaca AuditRepository/ListAudit menggunakan snapshot, outcome, UUID permintaan dan penyaringan dua arah AuditProperties. Migrasi nullable tanpa backfill, pengaman model terhadap edit/hapus dan penyaringan pergeseran tugas tanpa pergantian status ditambahkan. Belum diverifikasi runtime. Lanjutkan koreksi label historis, regresi dan validasi.

- C · Kontrak AuditItem dan dialog Operator lama diselaraskan untuk peran saat kejadian, hasil dan ID permintaan. Tetap gunakan fallback Tidak tercatat. Tanpa rute, filter atau fitur ekspor baru. Lanjutkan tes terisolasi.

- D · Dua tes baru semula menerima 401 dengan guard web. Setelah memakai Sanctum, SQLite terisolasi lulus 44 dari 48 (819 asersi, empat dilewati). MySQL 8.4.13 tmpfs alego-imp03a-f9b977a43792 di loopback 19363 lulus 5/5 (70 asersi), termasuk konkurensi. Label, port, UUID, hostname, pengguna dan schema kosong cocok sebelum migrasi. Container baru dihentikan. Lanjutkan validasi akhir dan sinkronisasi.

- E · php -l 10 berkas, tsc --noEmit, ESLint dua berkas dan git diff --check lulus. Dua tes konkurensi Google tambahan dalam schema bersama c69f5d7697d7 menghasilkan satu sukses dan satu galat users_single_super_admin di fixture hybridAdmin sebelum operasi audit. Race hybrid lulus sendiri di 0c1078c4a86f (9 asersi). Jangan melonggarkan indeks atau menghapus akun untuk mengatasi fixture. Lanjutkan sinkronisasi dan hasil binding terpisah.

- F · COMPLETED lokal. Binding Google lulus terpisah di b848122233d6 (25 asersi). Total tujuh tes MySQL unik lulus dalam eksekusi terisolasi. Keempat container alego-imp03a-* baru dihentikan, tmpfs lepas. API, database, MOD-21, matriks, gap, traceability dan handoff diselaraskan. QA browser belum dijalankan. Periksa sebagai Operator nama lama setelah perubahan peran, fallback Tidak tercatat, hasil dan UUID, lalu tolak akses non-Operator. Migrasi development dan produksi manual. IMP-02B belum dimulai.

<a id="imp-02b"></a>
## IMP-02B · Pencabutan sesi · PRF-BR-003 · GAP-031A
- A · upgrade-next-16.5.1 e8f4c79 bersih. Logout sudah memakai delete bersyarat. Perubahan sandi mencabut semua dan UI memanggil signOut. SID diperiksa di BFF, cache perlu penghalang saat tersambung ulang. L2. Gunakan grant Sanctum, batasi pemilik. Aksi lintas akun Operator tetap IMP-19B.

- B · ApplicationSessions, auth/sessions Laravel dan BFF, ChangePassword serta tes pemilik ditambahkan. SID dan token tetap privat. Tidak ada migrasi baru. Tes SQLite dengan guard IdentityEnvironment berjalan. Lanjutkan proteksi cache.

- C · BFF membedakan 401, 403 dan kegagalan sementara. NextAuth menahan respons penghapus cookie saat verifikasi tidak tersedia. Layout melepas cache akun saat offline, memuat ulang dan memeriksa me saat online. Ganti sandi kembali ke dashboard. Uji awal SQLite lulus setelah mencocokkan atribut opsional must_change_password. MySQL c4c814a3fb42 menunjukkan hitungan audit global dan benturan SA pada fixture baru, kini dibungkus transaksi rollback. Ulangi dengan worker logout konkuren. Regresi Google pada d2a05f36c9b6 dan 786c8ba9ea05 lulus terpisah.

- D · SQLite 31 lulus, 520 asersi, 5 khusus MySQL dilewati. MySQL tmpfs 8.4.13 di loopback 19363, identitas server, pengguna, schema kosong, label dan port diverifikasi sebelum migrasi. f4666ab47415 2/2, d2a05f36c9b6 1/1, 786c8ba9ea05 1/1, e1998a199fa8 5/5 termasuk dua worker logout dan hanya satu audit. Semua container fase dihentikan. Tes Node resolusi 401/403/503/offline lulus. Lanjutkan verifikasi eksplisit deaktivasi dan koneksi ulang.

- E · SQLite :memory: dengan PRAGMA, storage sementara dan override DB tak valid yang dinetralkan IdentityEnvironment. AccountTest dan GoogleTest akhir 31 lulus, 521 asersi termasuk deaktivasi dua token, lima khusus MySQL dilewati dan diuji pada MySQL. Delapan kasus MySQL unik lulus lintas kelompok, satu diulang. Node 2/2 dengan fetch dan event simulasi (peringatan MODULE_TYPELESS_PACKAGE_JSON). TypeScript dan ESLint berkas berubah lulus. PHP, Node dan ESLint native untuk diagnostik. Belum ada QA browser fisik.
- F · COMPLETED lokal untuk REST dan validasi ulang klien. Kontrak, matriks, GAP, traceability dan handoff diperbarui. QA manual dua perangkat sintetis setelah migrasi di QA terisolasi. Cabut B offline lewat API A, sambungkan B, periksa data lama tidak muncul dan akses ditolak, A tetap sah. Ulang dengan perubahan sandi lalu reset administratif. Periksa 403 dan gangguan sementara tanpa logout serta satu audit per pencabutan. Muat ulang dapat membuang draf lokal. WebSocket dan Push belum diuji. Jika regresi, tutup aksi baru dan autentikasi ulang sesi terdampak, jangan pulihkan token lama.

<a id="imp-03b"></a>
## IMP-03B · Proteksi referensi
- A · upgrade-next-16.5.1 3e5efb1 bersih sesudah 02B. EMP-BR-001, COR-FR-001 dan COR-BR-001. Batasi pada proteksi induk dan histori tanpa perubahan aturan koreksi atau assignment. Verifikasi MySQL terisolasi dan SQLite.

- B · CASCADE akun → profil, karyawan → absensi, target → anggota, anggota → aktivitas dan SET NULL divisi → profil berisiko menghilangkan histori. Batasi lima relasi. Pertahankan FK koreksi attendance_id, employee_id dan actor_id (NO ACTION), trigger immutable, FK tugas komposit, laporan dan snapshot audit independen. Analisis pemasaran turunan laporan di luar jalur ini. Arsip memperbarui profil dan mencabut sesi. DeleteDivisionUseCase perlu konflik terkontrol. Lanjutkan DDL dan uji data lama.

- C · Migration additive 2026_12_30_000001_protect_historical_references, trigger SQLite, penolakan HTTP 409 untuk divisi terpakai, penyesuaian tes snapshot tanpa profil dan HistoricalReferencesTest. MySQL fresh c815fd5e7742 lulus concurrent_super_admins. Lanjutkan rehearsal berisi data dan regresi.

- D · MySQL 8.4.13 tmpfs baru per kelompok alego-imp03b-* di 127.0.0.1:19363. Sebelum tulis cocokkan label, mount, port, hostname, akun, schema kosong, UUID server dan IdentityEnvironment. a0ce49ff2738 lulus 21 asersi berisi data setelah down hanya migrasi baru, seed sintetis, up dua kali. Profil, divisi, dua absensi, actor, koreksi, keanggotaan, aktivitas terlindungi. Arsip saat tugas terbuka mempertahankan referensi dan mencabut sesi. UPDATE dan DELETE ditolak trigger. SQLite rehearsal 20 asersi. MySQL 01d14b773f54 lulus tiga regresi termasuk logout konkuren. Google 5abb2daa87a7 dan e39e65635fe3 lulus terpisah, konflik schema bersama belum ditutup. Lanjutkan pemeriksaan konkurensi koreksi dan kesiapan migrasi.

- E · [Kesiapan migrasi](development/MIGRATION_STRATEGY.md#imp-03b-preflight) mencakup urutan 01B, 03A dan 03B, preflight, backup, locking, recovery dan verifikasi ulang. Development dan produksi tidak diakses. Lanjutkan sinkronisasi dan pengecekan akhir.

- F · COMPLETED lokal. Penguncian divisi sebelum pengecekan referensi melindungi pengecekan 409. Division kosong dapat dihapus. Perbandingan indeks mentah gagal di 05882fe00158 dan de893f371996 akibat nama otomatis MySQL. Setelah normalisasi nama FK pengganti saja, a3d6800411b9 lulus 23 asersi termasuk definisi indeks dan data lama. Worker absensi memakai IdentityEnvironment ber-UUID, f914096bbd68 lulus race checkout dan koreksi. Total MySQL delapan tes unik lulus dalam kelompok terpisah. Seluruh container baru dihentikan, tmpfs terlepas. SQLite :memory: akhir 49 lulus, 921 asersi, lima kasus khusus MySQL dilewati dan diuji terpisah. PHP native delapan berkas dan RTK git diff --check lulus. Tidak ada perubahan UI. Bukti lock volume nyata, backup aktual, preflight lingkungan dan migrasi tetap manual. Matriks, jejak, GAP, QA, API, database dan handoff diperbarui.

<a id="imp-04a"></a>
## IMP-04A · UI-HF-01 · GAP-UI-01
- Konfirmasi manual pengguna sesudah IMP-03B, bukan pengujian Codex. Development berhasil protect_super_admin batch 10, snapshot_audit_actor batch 11, protect_historical_references batch 12. Indeks unik SA dan request_id tersedia, lima trigger dan lima FK RESTRICT, jumlah akun tetap. QA-01 Super Admin, QA-02 Employee, QA-03 Operator, QA-04 Admin, QA-05 multi-device lulus menurut pengguna. Produksi belum dikonfirmasi. Utang fixture Google schema bersama tetap terbuka.
- A · upgrade-next-16.5.1 8033647 bersih. Dialog Radix memakai portal body dan Motion. Drawer navigasi native memakai showModal. Sheet tugas dan AlertDialog perlu bukti interaksi, khususnya pemulihan fokus. Chrome tersedia. Siapkan fixture lokal sintetis.

- B · Chrome headless 160, desktop dan sentuhan emulasi berhasil pada Divisi, Sheet → FormDialog → Select, Aktivitas dan Modal → AlertDialog. Klik sintetis dengan mousedown.preventDefault pada pemicu Divisi mereproduksi fokus kembali ke body di desktop. useOverlayFocus hanya merekam activeElement. Ini bukti cacat pemulihan fokus saat aktivasi tanpa fokus, bukan pembuktian laporan Safari gagal klik atau tutup. WebKit dan Safari belum tersedia.

- C · AdminLayout merekam tombol aktivasi tanpa fokus selama satu frame. useOverlayFocus memakai pemicu cadangan hanya saat activeElement adalah body. Guard lama, fokus Radix, pointer, animasi, portal dan validasi dipertahankan. Repro Divisi kini mengembalikan fokus pemicu pada Chrome headless.
- D · Fixture lokal tanpa API memuat Divisi, Employee, Customer, ActivityForm, AppSheet dengan ScrollArea, FormDialog, Select Radix, Modal, ImagePreviewDialog dengan GIF sintetis dan ConfirmDialog. Chrome desktop dan sentuh 390×730 lulus buka, input, X, Escape, pilih, submit sintetis dan kembali ke pemicu. Sheet dan Modal mewakili komposisi Task Drawer serta detail, bukan uji halaman penuh.

- E · Node native 70/70 pada ui-s1 sampai ui-s4-table, task, activity-timeline, daily-report, attendance-correction dan employee-avatar. TypeScript RTK dan ESLint native lima berkas lulus. Chrome 160 headless melalui CDP desktop 1280×820 dan sentuh 390×730 reduced motion lulus termasuk Target, validasi, submit, footer, scroll, konfirmasi, preview, Escape, Batal, X, drawer native dan tiga siklus tambahan. Percobaan tap sebelum scrollend sempat gagal membuka Select. Setelah menunggu scrollend rangkaian lulus, tanpa timeout aplikasi. Peringatan ukuran bundle fixture webpack tanpa minifikasi 1,99 MiB dan peringatan Node tipe modul. Profil dan bundle sementara berada di direktori temp. Tidak menguji WebKit, Safari, iPhone, keyboard virtual atau halaman penuh terautentikasi.

- F · PENDING_QA. Register defect, inventaris, matriks, GAP, jejak, panduan desain, konfirmasi development, QA, posisi dan handoff diselaraskan. Tidak ada perubahan backend, database atau dependensi. Menunggu Safari fisik.

<a id="imp-04a1"></a>
## IMP-04A.1 · WebKit Compatibility Testing
- A · HEAD 8033647 upgrade-next-16.5.1 dengan perubahan 04A belum dikomit, pertahankan semuanya. Playwright tidak ditemukan sebagai modul aplikasi, global atau Python. Cache npm memuat arsip 1.66.1. Isolasi Playwright dan browser di TEMP, gunakan kembali fixture lokal 04A tanpa backend.

- B · Playwright 1.66.1 dan WebKit 27.2 build 2413 pada TEMP terpisah. Menu popover TaskRows asli ditambahkan ke fixture 04A. Chromium Chrome 160 lulus dua mode. Trace WebKit desktop dan emulasi iPhone memperlihatkan timeout sesudah navigasi → Divisi → X. Probe focusin dan klik menunjukkan activeElement BODY saat tombol navigasi membuka dialog native. Perbandingan dengan fokus eksplisit sebelum showModal memulihkan tombol. Ini mengonfirmasi masalah fokus pada jalur itu, bukan seluruh laporan klik macet.
- C · AdminLayout dan Topbar meneruskan tombol sebenarnya ke openNavigationDrawer bersama. Fokus sebelum showModal tanpa scroll. Fixture memakai fungsi yang sama. Menunggu pengujian ulang.

- D · Uji ulang navigasi lulus. Trace berikut menunjukkan dua WebKit mengembalikan fokus ke kontainer Sheet setelah submit anak. FormData tersimpan, fokus bukan di tombol Form. Fallback sebelumnya terbatas pada body. Gunakan pemicu bila elemen aktif memuat tombol tersebut, pertahankan pemindahan fokus eksplisit ke elemen lain. Chromium dua mode tetap lulus.

- E · Fixture AppSheet dengan Menu asli dan kedua perbaikan lulus di empat konfigurasi, 70/70 regresi, tsc dan ESLint. Perluasan uji menggunakan TaskDrawer asli sedang diverifikasi. Trace lokal kegagalan di direktori TEMP alego-webkit-s6auIW serta alego-webkit-N3svLD, tidak masuk Git.

- F · IMP-04A.1 dan IMP-04A COMPLETED lokal. TaskDrawer serta popover Menu asli, tombol uji dan ActivityForm global dengan mutasi sintetis. Chromium Chrome 160.0.8195.44 dan WebKit 27.2 keduanya lulus desktop 1280×820 dan emulasi iPhone 13 sentuh 390×664. Chrome CDP lulus ulang desktop serta drag sentuh. Node native 70/70, RTK tsc dan ESLint terarah lulus. Peringatan ukuran bundle fixture tanpa minifikasi 2,46 MiB. Tidak ada perubahan dependensi, lockfile, DB atau deployment. Safari nyata dan iPhone fisik NOT_VERIFIED, lanjutkan sebagai QA rilis. Defect register, GAP, matriks, jejak, panduan desain, inventaris dan QA disinkronkan. IMP-04B belum dimulai.
