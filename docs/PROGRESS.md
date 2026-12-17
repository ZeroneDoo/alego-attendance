# Alego — Progres Pengembangan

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
