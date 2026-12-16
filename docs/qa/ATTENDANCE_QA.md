# QA Attendance 3.6A · 16 Desember 2026

Lingkup lokal otomatis. Hasil ini belum menyatakan kesiapan produksi.

## Checkpoint pemulihan

- COMPLETED · Baseline, perbaikan pergantian tanggal dan fokus, tes permanen dan build sudah selesai. SQLite 15 lulus/1 dilewati, MySQL 16 lulus, frontend 19 lulus. Suite matriks dan Employee pascaperbaikan 129 pemeriksaan lulus.
- IN PROGRESS · Memeriksa hasil akhir dashboard dan pemulihan jaringan di Chrome pada MySQL. Instance QA dikenali dari datadir khusus dan listener 19361. Storage terisolasi tersedia.
- FAILED · Probe penghapusan Employee masih menemukan avatar terakhir pada disk publik palsu. BLOCKED · Keputusan retensi sebelum perubahan penghapusan berkas.
- PENDING · Langkah berikutnya adalah mengambil hasil suite dashboard dan jaringan, menyelesaikan laporan, memeriksa diff dan menghentikan instance sementara.
- NOT TESTED · Kamera dan GPS fisik, tidur perangkat nyata, tengah malam waktu nyata, pembaca layar, HTTPS produksi.

## Lingkungan dan batas isolasi

- Windows, PHP 8.3.35, PHPUnit 11.5.57, GD termasuk WebP, Node dan Chrome headless. Next.js dijalankan dari build produksi dengan NextAuth dan route BFF eksplisit. Laravel melayani permintaan pada loopback. Tidak menggunakan tunnel.
- Nama basis data operasional dibaca dari konfigurasi lokal untuk pemeriksaan benturan dan tidak dicantumkan di laporan. Pengujian memakai instance MySQL Community 8.0.30 terpisah, datadir sementara baru, bind 127.0.0.1 port 19361, MySQL X nonaktif, akun acak per skema. PID proses anak dan lokasi datadir diperiksa sebelum provisioning. Server pengujian tidak memakai akun aplikasi.
- Setiap suite MySQL menggunakan database baru bernama `alego_attendance_test_` ditambah 12 digit heksadesimal kecil. Aplikasi memverifikasi environment, driver, nama koneksi, hasil DATABASE(), port dan versi sebelum migrasi. Worker memeriksa database aktif lagi. PHPUnit memakai disk palsu. Setiap suite browser memakai storage aplikasi sementara sendiri dan akun sintetis. Tidak ada migrate:fresh, penghapusan foto operasional atau perubahan jam OS.
- Baseline Git berisi 81 entri status termasuk perubahan lama dan berkas belum terlacak. Tidak dilakukan reset atau commit. Peringatan LF ke CRLF pada Git Windows tidak menyebabkan diff check gagal.

## Mengulang tes permanen

Jalankan dari checkout lokal dengan dependensi proyek sudah tersedia, konfigurasi testing terisolasi, APP_KEY pengujian, font watermark terbaca, dan tanpa cache konfigurasi operasional. Jangan gunakan akun MySQL operasional. PHPUnit XML tidak memaksa SQLite. Gunakan proses PowerShell baru untuk setiap mesin basis data.

```powershell
Set-Location backend
$env:APP_ENV = 'testing'
$env:APP_DEBUG = 'false'
$env:APP_CONFIG_CACHE = Join-Path $env:TEMP ([guid]::NewGuid().ToString() + '.php')
$env:DB_URL = ''
$env:DB_SOCKET = ''
$env:SESSION_DRIVER = 'array'
$env:CACHE_STORE = 'array'
$env:QUEUE_CONNECTION = 'sync'
$env:DB_CONNECTION = 'sqlite'
$env:DB_DATABASE = ':memory:'
$env:ALEGO_TEST_MYSQL = '0'
php -d extension=pdo_sqlite vendor/bin/phpunit
```

Untuk MySQL, ulangi konfigurasi proses di atas sebelum perintah PHPUnit, tetapkan DB_DATABASE ke nama skema QA baru, ganti tiga variabel terakhir dan pasok DB_USERNAME serta DB_PASSWORD dari pengelola kredensial QA. Pastikan hanya skema kosong hasil provisioning khusus QA dapat diakses. Verifikasi hasil pemeriksaan read-only sebelum menjalankan PHPUnit. Jangan lanjut bila parameter tidak cocok.

```powershell
$env:DB_CONNECTION = 'mysql'
$env:DB_HOST = '127.0.0.1'
$env:DB_PORT = '19361'
$env:ALEGO_TEST_MYSQL = '1'
if ($env:DB_DATABASE -cnotmatch '^alego_attendance_test_[0-9a-f]{12}$' -or !$env:DB_USERNAME -or !$env:DB_PASSWORD) { throw 'Periksa environment QA' }
php -r 'require "vendor/autoload.php"; $app=require "bootstrap/app.php"; $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap(); $r=DB::selectOne("select database() db, @@port p, version() v"); if(!app()->environment("testing") || $r->db!==getenv("DB_DATABASE") || $r->p!=19361 || !str_starts_with($r->v,"8.") || DB::select("show tables")) exit(1); echo $r->v;'
if ($LASTEXITCODE) { throw 'Koneksi QA tidak sesuai' }
php vendor/bin/phpunit
```

Frontend dari root proyek, dengan konfigurasi NextAuth dan Laravel QA, diikuti pemeriksaan diff.

```powershell
Set-Location frontend_v2
rtk tsc --noEmit --incremental false
rtk npm run lint
rtk npm run build
node --test --test-timeout=45000 tests/*.test.mjs
Set-Location ..
git diff --check
```

## Skenario browser yang dapat diulang

Harness CDP lokal bersifat sementara. Perintah Node di atas menguji logika dan BFF dengan upstream simulasi. Untuk mengulangi integrasi penuh, gunakan skema MySQL kosong lain yang lulus pemeriksaan di atas. Tetapkan storage pengujian dengan useStoragePath sebelum bootstrap aplikasi Laravel pada router pengujian. Gunakan `php artisan migrate --no-interaction` hanya pada skema terverifikasi. Jalankan PHP server lokal dengan router QA tersebut, dan `npm run start -- --hostname 127.0.0.1 --port 13451` di frontend_v2. Arahkan NEXTAUTH_URL ke origin lokal itu dan LARAVEL_API_URL ke server QA. Gunakan profil Chrome baru, kamera virtual dan geolokasi emulasi (0, 0), tanpa izin mikrofon.

1. Siapkan satu Super Admin, satu Admin, dua belas Employee aktif dan satu nonaktif. Gunakan tiga divisi, salah satunya kosong. Tempatkan Employee pertama di divisi pertama, sisanya di divisi kedua. Siapkan satu catatan checked_in milik Employee aktif lain hari ini.
2. Verifikasi akses tamu dan login nonaktif ditolak. Login Employee pertama, periksa riwayat kosong dan tiga request Attendance unik. Buka absensi, tolak izin, ulangi, tangkap ulang, lalu lakukan check-in dan check-out. Kembali ke dashboard setelah setiap aksi. Periksa kalender, riwayat, detail, gambar, logout dan ganti Employee. Pastikan detail dan gambar akun pertama menghasilkan 404 untuk Employee kedua.
3. Ulangi dengan kedua administrator. Periksa 13 Employee master, 12 aktif, 2 check-in, 1 selesai, 1 menunggu, 10 tanpa check-in. Halaman kedua berisi dua baris dan summary tetap sama. Periksa filter semua status, divisi kosong, pencarian dari halaman lain, minggu lalu dan kembali ke minggu ini. Pastikan POST personal 403.
4. Fokuskan tombol sel berisi catatan, tekan Enter dan Escape. Periksa fokus kembali ke tombol semula. Untuk pemeriksaan otomatis tombol Tutup, jalankan isi [attendance-focus.js](attendance-focus.js) sebagai snippet DevTools di matriks QA. Hasil sukses bernilai true. Jangan jalankan pada data aktual.
5. Untuk rollover, gunakan jam Carbon di router QA sementara dan Date.now pada tab uji saja, dari tanggal server ke pukul 00.00.02 WIB hari berikutnya. Simulasikan pageshow, focus atau visibilitychange. Periksa tanggal baru, tindakan yang sesuai dan cache pengguna. Pulihkan jam fixture. Jangan menafsirkan perilaku ini sebagai keputusan mengenai shift lintas tanggal.
6. Untuk gangguan jaringan, hambat GET today sebelum kirim, tahan lalu tolak Promise POST, atau buang respons setelah Laravel mengembalikan sukses. Pastikan tidak ada pengiriman otomatis ulang. Blokir URL gambar untuk memeriksa fallback. Tunggu indikator DOM atau respons yang diharapkan sebelum memeriksa hasil.

## Register cacat dan verifikasi

| ID | Tingkat dan status | Reproduksi dan dampak | Penyebab, tindakan dan bukti |
|---|---|---|---|
| ATT-01 | P1 · PASSED | Biarkan halaman personal terbuka setelah check-out. Majukan waktu QA ke hari berikutnya di WIB dan aktifkan tab. Semula tanggal lama dan status selesai tetap terlihat. Seharusnya GET hari ini menentukan ulang status. | useDayChange sebelumnya hanya di dashboard, mengandalkan satu timer. Pindahkan ke features/attendance/presentation/hooks, gunakan pada AdminAttendancePage, EmployeeAttendancePage, AttendanceOverview dan AttendanceSnapshot. Helper di attendance.ts memeriksa timer, focus, pageshow, visibilitychange dan mencegah invalidasi ganda. Tes dashboard-attendance.test.mjs dan Chrome dengan zona America/Los_Angeles serta waktu Laravel terkontrol lulus. |
| ATT-02 | P1 · PASSED | Fokuskan tombol catatan pada matriks dengan keyboard. Tekan Enter lalu Escape. Pada kedua role admin fokus tidak kembali ke pemicu. | Cleanup useEffect berjalan setelah dialog dilepas. AttendanceDialog.tsx menutup dialog di cleanup useLayoutEffect, lalu memulihkan fokus ke elemen yang masih terhubung. Enter, Escape, pemulihan dan attendance-focus.js lulus pada kedua role. |
| DATA-01 | P1 · FAILED / BLOCKED | Buat Employee sintetis dengan avatar, ganti avatar dan hapus Employee. Probe SQLite pada Storage::fake('public') menunjukkan avatar terakhir tetap ada. Harapan privasi perlu konfirmasi pemilik produk. | Store dan Update menangani unggahan dan pergantian, DeleteEmployeeUseCase dan EmployeeRepository::delete menghapus data tanpa kebijakan file. Belum ada izin menghapus permanen. Putuskan retensi, akses, dan penanganan file pascakomit. Tidak ada penghapusan file produksi. |
| TOOL-01 | P2 · OPEN | Node mengeluarkan MODULE_TYPELESS_PACKAGE_JSON saat .mjs mengimpor TypeScript ESM, misalnya attendance.keys.ts. | package.json frontend tidak mendeklarasikan tipe modul. Node mengenali sintaks lalu memuat ulang sebagai ESM. Dampak berupa overhead pemuatan tes. Tidak mengubah semantik paket atau menonaktifkan peringatan. |

Catatan harness. Pengiriman keyDown tanpa karakter Enter awalnya hanya memfokuskan sel. Setelah event CDP menyertakan karakter Enter, dialog terbuka dan masalah pemulihan fokus dapat direproduksi. Pemeriksaan final menguji pembukaan dan pemulihan secara terpisah.

## Matriks tes permanen

| Suite | Baseline | Akhir setelah perbaikan |
|---|---|---|
| PHPUnit SQLite memori | 12 lulus, 0 gagal, 1 dilewati, 190 assertion | 15 lulus, 0 gagal, 1 dilewati, 245 assertion |
| PHPUnit MySQL 8.0.30 | 13 lulus, 0 gagal, 0 dilewati, 249 assertion | 16 lulus, 0 gagal, 0 dilewati, 367 assertion |
| Node frontend | 18 lulus | 19 lulus, 0 gagal, 0 dilewati |
| TypeScript, ESLint, build | PASSED, 26/26 halaman | PASSED, 26/26 halaman |

- PASSED · MySQL. AttendanceTest dan tests/Support/attendance-worker.php memeriksa koneksi dan indeks unik employee_id + attendance_date. Dua proses PHP independen menunggu barrier sebelum SQL insert atau SELECT FOR UPDATE. Tanpa check-in kedua check-out mendapat 422. Pasangan check-in mendapat 201 dan 422, pasangan check-out mendapat 200 dan 422. Akhirnya satu baris completed, satu foto per aksi dan dua log. SQLite melewati tes khusus MySQL ini. Kegagalan log yang disengaja memverifikasi rollback dan pembersihan hanya file baru.
- PASSED · Upload. JPEG, PNG dan WebP, batas dimensi dan ukuran, file kosong atau rusak, GIF, koordinat di luar batas dan jenis foto tidak valid. Laravel menerima JPEG valid bernama PNG dengan MIME klien PNG berdasarkan isi sebenarnya. GD mengode ulang menjadi JPEG privat bernama UUID. Uji 5 MiB memakai metadata ukuran file palsu, bukan pengukuran batas proxy. Watermark tiga baris diperiksa melalui piksel dan screenshot nama uji, tanggal, jam WIB dan GPS. Respons tidak memuat path file. File hilang menghasilkan 404.
- PASSED · Laravel. Kredensial salah, bearer tidak valid dan token dicabut menghasilkan 401. Deaktivasi setelah login menghasilkan 403. Data pemilik, waktu dan status ditetapkan server meski input mencoba mengganti identitas, tanggal, status atau waktu. Detail dan foto milik Employee lain ditolak. Middleware Laravel tetap otoritatif.
- PASSED · Master Data. Tes HTTP Laravel mencakup daftar, filter, pencarian, relasi, kode otomatis, pembuatan, detail, perubahan, penonaktifan, penggantian avatar, penghapusan entitas uji dan log. Regresi kedua master melalui UI dibatasi pada tautan, ringkasan dan filter. Pengecualian file terakhir dicatat pada DATA-01.

Checkpoint kedua · COMPLETED untuk tes permanen, diagnostik dan perbaikan ATT-01/02. Berkas yang berubah tercatat pada register dan suite di atas. Langkah berikutnya adalah merangkum hasil browser dan menutup lingkungan uji.

## Bukti browser dan performa

Checkpoint ketiga · COMPLETED. Log akhir ketiga suite lokal setelah perbaikan diperiksa ulang saat pemulihan. Semua proses berakhir dengan kode 0. Angka berikut menghitung pemeriksaan per skenario CDP, termasuk role dan viewport berulang, terpisah dari jumlah tes Node dan PHPUnit.

| Suite Chrome → NextAuth → BFF → Laravel → MySQL | Lulus | Gagal | Dilewati |
|---|---:|---:|---:|
| Employee dan monitoring dua role, media, rollover, fokus | 129 | 0 | 0 |
| Dashboard, lintas akun, akses dan navigasi | 92 | 0 | 0 |
| Izin, pengiriman terputus dan pencabutan token | 24 | 0 | 0 |

- PASSED · Login, profil, logout, guest, dua Employee berbeda, deaktivasi saat sesi aktif, token dicabut, Admin dan Super Admin. Tidak ditemukan token Laravel di sesi browser. Uji langsung BFF menolak role salah, POST administratif, detail dan foto milik akun lain. Foto privat terotorisasi menggunakan private, no-store dan nosniff, URL same-origin langsung dan tidak dimuat pada dashboard.
- PASSED · End-to-end database nyata. Check-in dan check-out menghasilkan dua foto di storage sementara, state completed bertahan setelah reload. Kalender, riwayat, detail, seluruh dashboard, matriks tujuh hari, dua halaman karyawan, filter dan seluruh populasi sesuai fixture. Login karyawan kedua tidak menampilkan catatan akun pertama.
- PASSED · Simulasi jaringan. Preflight gagal mencegah POST. Saat POST tertahan tombol terkunci. Penolakan Promise tidak memicu pengiriman kedua. Ketika respons sukses sengaja dibuang setelah penyimpanan, status dibaca ulang dan tombol konfirmasi lama dinonaktifkan. Uji 422 monitoring, 404 detail, blokir foto, loading, retry dan populasi kosong menggunakan injeksi pada browser. Database tetap nyata.
- PASSED · Kamera virtual, izin setelah interaksi, kegagalan izin, perangkat hilang, inisialisasi gagal, API kamera tidak tersedia, pelepasan stream terlambat, setelah pengambilan dan saat batal, ambil ulang, GPS baru per aksi, koordinat nol dan tidak valid, timeout, lokasi tidak tersedia dan retry. Insecure context ditinjau dari guard kode. Uji browser pada origin HTTP tidak tepercaya dan unmount lewat perpindahan rute saat kamera aktif belum dilakukan.
- PASSED · Simulasi tanggal dengan waktu server terkontrol, zona browser berbeda, pageshow/focus di Employee dan visibilitychange di dashboard. Tanggal baru tanpa catatan kembali menawarkan check-in. Belum ada kebijakan lintas hari untuk record terbuka. Jam OS tidak diubah. Batas bulan, tahun, tahun kabisat dan awal minggu diuji terpisah.
- PASSED · Uji layout dan screenshot pada 1440, 390, 320 px untuk dashboard tiga role, halaman personal, capture, detail dan matriks. Gulir tabel dibatasi dalam kontainer dengan kolom nama tetap. Fokus terlihat, Enter/Escape, header tabel, teks grafik, label dan status nonwarna ditinjau. Pemeriksaan DOM dan visual ini bukan sertifikasi aksesibilitas.
- PASSED · Network Resource Timing pada fixture. Dashboard Employee memuat tiga respons unik berukuran 664, 110 dan 128 byte saat data kosong. Dashboard administratif memakai dua request per_page=1, 2.445 dan 3.003 byte setelah dekode. Tidak ditemukan polling atau duplikasi identik pada pembukaan awal.
- Observasi DB::listen sementara di router QA tanpa menyimpan SQL, binding atau data pengguna. Sampel satu sesi dashboard mencatat 9 query/9,59 ms untuk hari ini (1 baris), 8/3,51 ms untuk minggu (1 baris), 9/9,32 ms untuk minggu (10 baris). Angka adalah akumulasi waktu SQL sejak listener aktif, tidak termasuk pemeriksaan isolasi. Tidak ada indikasi N+1 dalam sampel ini. Indeks unik Employee/tanggal diverifikasi dengan SHOW INDEX. Tidak ada perubahan indeks dan tidak ada klaim kapasitas produksi.

## Persiapan staging HTTPS dan checklist 3.6B

Status NOT TESTED untuk staging, perangkat fisik dan produksi. Usulan berikut menunggu persetujuan, tanpa pemasangan atau perubahan global.

1. Sediakan hostname staging privat di jaringan uji dengan sertifikat valid, SAN yang cocok dan rantai tepercaya pada perangkat. Batasi akses ke peserta uji. Gunakan akun sintetis, MySQL dan storage tersendiri. Jangan membuka tunnel publik atau memakai sertifikat yang memerlukan bypass.
2. NEXTAUTH_URL harus sama dengan origin HTTPS publik staging. LARAVEL_API_URL hanya di server, menunjuk Laravel QA melalui jaringan tepercaya. Gunakan secret terpisah dan APP_DEBUG=false. Periksa cookie sesi Secure, HttpOnly dan SameSite, logout dan pencabutan token pada HTTPS. Proxy harus menetapkan ulang host dan protokol, membuang forwarded header dari klien dan hanya mempercayai proxy yang ditentukan. Tidak ditemukan konfigurasi eksplisit trustProxies di bootstrap/app.php. Verifikasi topologi sebelum mengubah konfigurasi.
3. Uji penolakan origin asing dan penerusan multipart tanpa mengubah boundary secara manual. Sesuaikan batas proxy, Node dan PHP untuk file 5 MiB beserta overhead multipart. CLI lokal menunjukkan upload_max_filesize dan post_max_size 2G, bukan rekomendasi deployment. Uji 413/422, timeout dan batas 4096 px. Aktifkan GD, dukungan JPEG/PNG/WebP, FreeType dan font terbaca. Pastikan disk private berada di luar webroot, tanpa symlink publik atau cache CDN. Periksa izin baca/tulis minimum, log tanpa rahasia, dan 5xx generik.
4. Pada Safari iOS dan Chrome Android, uji izin awal, penolakan, pencabutan, pemulihan, rotasi kamera depan, retake, ketajaman watermark, pencarian GPS berulang, jaringan buruk, mode pesawat, double tap, pindah tab, kunci layar dan resume. Pastikan indikator kamera padam setelah tutup dan navigasi.
5. Uji tengah malam nyata, perubahan bulan dan akun, cache, tombol kembali, logout, akses gambar sesudah logout, zoom, keyboard, VoiceOver/TalkBack serta label tabel dan grafik. Jangan mengasumsikan aturan shift malam. Catat perangkat, browser, waktu WIB, hasil dan bukti yang disamarkan.
6. Syarat rilis meliputi keputusan privasi DATA-01, tidak ada P0/P1 terbuka tanpa mitigasi disetujui, uji staging/perangkat dan aksesibilitas, validasi sertifikat, cookie, batas upload, penyimpanan dan uji ulang seluruh regresi setelah perbaikan. Belum ada persetujuan rilis.

Langkah berikutnya pada checkpoint ini adalah menutup layanan QA, memeriksa diff akhir dan memperbarui PROGRESS.md.

## Checkpoint akhir

COMPLETED · Suite pascaperbaikan telah dikonfirmasi. Proses sementara Laravel, Next.js dan Chrome selesai. Sebelum shutdown MySQL, PID, datadir aktif dan daftar skema diperiksa. Hanya 13 skema QA di luar skema sistem. Shutdown berhasil, nol listener tersisa di tiga port uji dan nol proses Chrome dengan profil QA. Direktori temporer berisi bukti, data sintetis dan storage privat uji dipertahankan di luar repositori. Tidak ada penghapusan basis data. DATA-01 tetap BLOCKED untuk keputusan retensi. Tidak ada deploy atau eksekusi fase berikutnya.

## Phase 3.6B.1 · Lingkungan HTTPS privat

Checkpoint 1 · Pemeriksaan Windows 16 Desember 2026. LAN 192.168.18.7/24 berprofil Public, antarmuka Private lain /32. Firewall aktif. Ada listener lama di 443, 3000, 8000 dan [::]:3306. Keterjangkauan MySQL lama dari LAN belum diketahui. Jangan mengubah profil atau aturan global untuk membuka akses. Port 8443, 13451, 18451 dan 19361 tersedia saat pemeriksaan. NEXTAUTH_URL lokal dan URL Laravel memakai HTTP loopback. Tidak ada CA Alego yang teridentifikasi di root store. OpenSSL dan nginx tersedia, mkcert tidak ditemukan.

Dokumentasi Next.js terpasang menyediakan --experimental-https untuk next dev. Uji dipilih memakai next start di loopback di belakang terminasi TLS lokal menggunakan Node bawaan untuk mempertahankan build produksi dan membatasi Host serta IP sumber. Tidak memasang tool, CA atau firewall. Berikutnya siapkan fixture dan verifikasi HTTPS lokal.

Checkpoint 2 · PASSED lokal. Berkas di docs/qa/device menyediakan launcher PowerShell, router PHP khusus QA, terminasi TLS dan probe Node. CheckOnly meluluskan 13 pemeriksaan dengan MySQL 8.0.30. Dua gambar sintetis privat dan nol gambar publik. Empat port QA bebas sesudah shutdown. Tidak ada CA sesi dipasang di Windows. LAN, trust ponsel dan secure context browser HTTPS masih menunggu verifikasi.

Checkpoint 3 · Pemilik mengonfirmasi LAN tepercaya dan memberi izin akses hanya untuk IP ponsel. Persetujuan sertifikat terbatas pada pembuatan, tidak mencakup pemasangan trust. Tidak ada perubahan firewall atau konfigurasi global. CheckOnly loopback kedua meluluskan 15 pemeriksaan termasuk GET /login dan /__qa. Halaman /__qa hanya memeriksa window.isSecureContext dan keberadaan API perangkat di browser yang membukanya. Probe Node memeriksa respons halaman, tanpa menjalankan JavaScript browser. Kunci TLS sesi loopback telah dibersihkan. Berikutnya verifikasi IP LAN laptop dan batas sumber.

### Menjalankan lingkungan perangkat

Gunakan PowerShell 7.4+ di root proyek pada laptop QA. Skrip memerlukan build produksi frontend_v2, PHP dengan pdo_mysql, GD dan font watermark, Node, serta binary MySQL 8.0.30 di PATH. Jalankan di terminal khusus. Tidak diperlukan instalasi global. Pastikan jaringan Wi-Fi privat tepercaya. Jangan melanjutkan bila LAN berubah, ada keraguan mengenai jangkauan database lain, atau port sudah terpakai.

```powershell
# Uji otomatis loopback, selesai dengan shutdown
pwsh -NoProfile -File docs/qa/device/Start-AlegoQA.ps1 -CheckOnly

# Akses origin IP LAN dari laptop saja, tanpa memasukkan ponsel
pwsh -NoProfile -File docs/qa/device/Start-AlegoQA.ps1 -CheckOnly -Address 192.168.18.7

# Sesi interaktif setelah izin dan IP ponsel dikonfirmasi
$phone = Read-Host 'IPv4 Wi-Fi ponsel yang diizinkan'
pwsh -NoProfile -File docs/qa/device/Start-AlegoQA.ps1 -Address 192.168.18.7 -Phone $phone
```

- Periksa alamat Wi-Fi laptop memakai `Get-NetIPAddress -AddressFamily IPv4`. Jika IP berubah, sesuaikan Address dan URL, lalu buat sesi baru. Sertifikat memakai subjectAltName bertipe IP untuk alamat yang dipilih. Jangan mengganti URL dengan nama komputer atau localhost di ponsel.
- Skrip meminta sandi QA baru minimal 16 karakter pada sesi interaktif. Gunakan sandi acak khusus pengujian. Identitas uji mengikuti nama platform huruf kecil di domain example.test dan ditentukan di laravel.php. Bagikan hanya melalui kanal privat. Sandi, key dan identitas pegawai operasional tidak disimpan di repository. Probe mempunyai akun terpisah agar tidak mengisi absensi akun perangkat.
- Tiap sesi memakai folder baru di `%LOCALAPPDATA%\Alego-QA\<id>` dengan ACL pengguna Windows, datadir, skema, akun DB, APP_KEY, NEXTAUTH_SECRET dan storage privat unik. Endpoint Laravel memeriksa mode testing, driver, DATABASE(), port, versi, datadir dan disk lokal. Migrasi dan fixture hanya pada skema kosong terverifikasi. Laravel 127.0.0.1:18451, MySQL 127.0.0.1:19361, Next.js 127.0.0.1:13451. Tidak ada perubahan .env aplikasi.
- Satu proxy Node HTTPS pada IP terpilih port 8443. Proxy membatasi sumber ke alamat laptop dan satu ponsel pilihan, memeriksa Host serta Origin, menulis ulang forwarded headers, dan mempertahankan cookie serta multipart. NEXTAUTH_URL menggunakan origin HTTPS tersebut. LARAVEL_API_URL hanya di server. Untuk firewall Windows, bila akses terhalang, minta persetujuan dulu untuk aturan masuk sementara TCP 8443 khusus IP laptop, IP ponsel, executable Node dan profil aktif. Jangan menonaktifkan firewall, membuka seluruh subnet atau mengizinkan port backend. Aturan Node lama ditemukan pada profil Public. Jangan mengandalkannya sebagai pembatas IP. Jangkauan aktual dari perangkat lain belum diuji.
- Sertifikat CA per sesi berlaku dua hari. Kunci CA hanya di memori saat penerbitan. Leaf berlaku satu hari. Probe Node memercayai CA hanya dalam proses pengujian lewat NODE_EXTRA_CA_CERTS, dengan verifikasi TLS aktif. Tidak ada trust sistem atau browser baru. Setiap peluncuran mengganti sertifikat. Jangan gunakan CA dari sesi CheckOnly yang sudah berhenti.
- **Izin trust belum diberikan.** Langkah pemasangan berikut hanya berlaku setelah keputusan terpisah. Pindahkan hanya file publik Alego-QA-<id>.cer dari sesi aktif melalui kabel atau kanal privat. Cocokkan hash SHA-256 dengan yang tampil di terminal memakai `Get-FileHash -Algorithm SHA256`. Jangan mengirim folder, file .key, log atau datadir. Jangan melewati peringatan sertifikat.

### Android Chrome dan iOS Safari

1. Hubungkan laptop dan satu perangkat uji ke Wi-Fi tepercaya yang sama tanpa isolasi antarklien. Di Android lihat detail Wi-Fi untuk alamat IPv4. Di iOS buka Pengaturan → Wi-Fi → ⓘ → Alamat IP. Pastikan IP yang dipakai launcher cocok. Jika perangkat berganti, akhiri sesi lama dan gunakan IP baru.
2. Android, hanya jika disetujui. Di perangkat uji buka Setelan → Keamanan & privasi → Setelan keamanan lainnya → Enkripsi & kredensial → Instal sertifikat → Sertifikat CA. Pilih .cer publik yang diverifikasi, ikuti verifikasi perangkat. Nama menu berbeda antarvendor. Bila CA pengguna ditolak oleh kebijakan perangkat atau Chrome, hentikan dan gunakan staging tepercaya setelah mendapat izin. Lihat [panduan Android](https://support.google.com/pixelphone/answer/2844832).
3. iOS, hanya jika disetujui. Buka .cer dari file yang telah diverifikasi, lalu Pengaturan → Umum → VPN & Manajemen Perangkat. Instal profil QA yang benar. Buka Umum → Mengenai → Pengaturan Kepercayaan Sertifikat, aktifkan kepercayaan penuh hanya untuk CA sesi ini. Rujuk [petunjuk Apple](https://support.apple.com/en-us/102390).
4. Buka `https://192.168.18.7:8443/__qa` di Chrome Android atau Safari iOS. Hanya lanjut jika tanpa peringatan TLS dan ketiga indikator tersedia. Halaman ini tidak meminta izin. Lanjut ke `https://192.168.18.7:8443/login` dan gunakan akun QA platform serta sandi yang dibuat saat startup.
5. Untuk pengujian manual fase berikutnya pilih Absensi → Check-in. Pastikan permintaan izin muncul setelah klik, izinkan kamera dan lokasi saat digunakan, ambil ulang swafoto dan periksa akurasi sebelum konfirmasi. Verifikasi riwayat, detail, watermark, check-out, logout dan penolakan akses foto setelah logout. Gunakan hanya subjek uji yang menyetujui pengambilan foto dan lokasi. Acuan [kamera](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) dan [lokasi](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition).
6. Logout dan tutup tab. Tekan Enter pada prompt launcher untuk menghentikan proxy, Next.js, Laravel dan MySQL QA. Konfirmasi tidak ada listener QA dengan `Get-NetTCPConnection -State Listen | Where-Object LocalPort -in 8443,13451,18451,19361`. Jika ada, verifikasi pemilik sebelum tindakan. Jangan menghentikan proses lain. File kunci server dihapus pada shutdown normal. Storage, database dan log uji tetap di folder sesi terbatas. Tentukan retensi sebelum mengumpulkan foto fisik.
7. Jika trust pernah dipasang, Android → Enkripsi & kredensial → Kredensial tepercaya → Pengguna, hapus hanya CA Alego QA sesi tadi. Di iOS matikan kepercayaan di Pengaturan Kepercayaan Sertifikat lalu hapus profil sesi di VPN & Manajemen Perangkat. Hapus salinan file publik dari perangkat. Jangan menghapus seluruh kredensial. Cabut izin kamera dan lokasi situs jika tidak lagi diperlukan.

Checkpoint 4 · PASSED dari laptop ke IP LAN dengan daftar izin laptop saja. 15/15 pemeriksaan melalui HTTPS, termasuk /__qa, /login, penolakan tamu, login NextAuth, cookie Secure HttpOnly SameSite=Lax, sesi tanpa token Laravel, profil BFF, pembatasan role, penolakan origin asing, PNG sintetis 5 MiB diterima dan 5 MiB + 1 byte menghasilkan 422, JPEG privat no-store, check-out, logout Laravel, foto 401 dan logout NextAuth. PHP khusus QA memakai upload_max_filesize 5M dan post_max_size 6M. Aplikasi operasional tidak dipakai. Pengujian lintas perangkat masih menunggu IP dan trust yang disetujui.

## Keputusan pemilik sebelum Phase 4.1 · 16 Desember 2026

Attendance automated QA **COMPLETED**. Phase 3.6B.2 dan Phase 3.6B.3 **DEFERRED**. Attendance production readiness **NOT VERIFIED**. Pemeriksaan HTTPS laptop lulus, penerima diagnostik terakhir berhenti tanpa mencatat koneksi ponsel. Tooling HTTPS dipertahankan.

Backlog rilis mencakup kamera dan GPS fisik, Chrome Android, Safari iOS, pergantian tengah malam nyata, pembaca layar, HTTPS produksi, sleep/resume perangkat, keputusan retensi avatar DATA-01 serta peringatan Node.js TOOL-01 yang tidak memblokir. Pengujian yang ditunda belum lulus verifikasi.
