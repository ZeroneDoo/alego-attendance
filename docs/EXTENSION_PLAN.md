# Phase 4.7.0 · Rencana ekstensi MVP Alego

## 4.7B.2.3 · Pengelolaan karyawan terpadu

Super Admin mengelola Admin dan Employee lewat Employee Management. Admin hanya mengelola Employee. Operator hanya memantau teknis. Employee tidak mengelola akun. Hanya seeder instalasi yang membuat Super Admin (Credentials) dan Operator (Google). Admin dan Employee memakai Google. Target hybrid belum diaktifkan.

Ketentuan ini menggantikan alur akun dahulu, Manajemen Akun terpisah, pendaftaran dan perubahan peran istimewa, serta pemberian kata sandi sementara saat registrasi. Kata sandi sementara hanya untuk pemulihan darurat Super Admin. Aturan lain tetap berlaku. Daftar 38 keputusan di bawah adalah riwayat. Koreksi khusus berlaku pada 1, 3–5, 19–20, 28, 33 dan 35–36. Perubahan peran terbatas pada Admin ↔ Employee oleh Super Admin. Email Google diubah dalam formulir profil dengan konfirmasi, reset tautan, pencabutan sesi dan audit.

> Catatan versi terdahulu yang bertentangan dengan kebijakan di atas sudah tidak berlaku.

Kebijakan 4.7B.2.2 menggantikan target Google-only dan recovery Google Super Admin. Implementasi belum diaktifkan. Bagian 2 adalah audit historis. Bagian 5–9 tetap rencana.

## 1. Riwayat 38 aturan sebelum revisi 4.7B.2.3

1. Operator hanya memantau teknis dan mengelola akun dalam batas izin. Tidak ada warisan akses bisnis Super Admin.
2. Kebijakan final hybrid menggantikan Google-only. Super Admin hanya Credentials. Operator, Admin dan Employee hanya Google OAuth 2.0 / OIDC dengan Gmail atau Workspace terverifikasi dan terdaftar.
3. Hanya Operator dan Super Admin boleh mendaftarkan akun. Pendaftaran publik dan pembuatan otomatis saat login dilarang.
4. Hanya Super Admin boleh mendaftarkan Operator dan Super Admin. Operator boleh mendaftarkan Admin dan Employee.
5. Admin dan Super Admin mengelola profil karyawan. Admin tidak boleh membuat akun, termasuk melalui CRUD profil.
6. Hari kerja awal Senin–Jumat. Super Admin mengatur hari kerja mingguan dan kalender libur perusahaan.
7. Hari libur perusahaan dikeluarkan dari hari kerja efektif. Hitung tanggal dalam Asia/Jakarta tanpa asumsi libur nasional otomatis.
8. Check-in dan check-out tetap tersedia pada hari nonkerja dan libur.
9. Admin dan Super Admin mencatat izin, sakit atau cuti sehari penuh yang sudah dikonfirmasi, satu atau beberapa hari inklusif.
10. Durasi dan dampak izin hanya mencakup tanggal kerja efektif.
11. Tolak pengajuan pencatatan bila tanggal efektif beririsan dengan absensi yang sudah ada.
12. Izin aktif memblokir check-in pada tanggal efektif hingga dibatalkan.
13. Admin dan Super Admin boleh membatalkan izin historis dengan alasan wajib dan jejak audit.
14. Laporan wajib pada hari kerja biasa. Izin, sakit dan cuti efektif membebaskan kewajiban.
15. Laporan hari nonkerja atau libur bersifat opsional dan tetap mensyaratkan check-in sah pada hari yang sama.
16. Tenggat dan kunci historis berlaku juga untuk laporan opsional. Pertahankan laporan terkirim. Hari opsional dan bebas kewajiban tidak dihitung terlewat atau masuk rasio wajib.
17. Admin dan Super Admin dapat membuat absensi yang hilang dan memperbaiki waktu masuk atau pulang tanpa batas mundur. Wajib alasan dan audit nilai awal serta baru. Dilarang waktu mendatang, urutan salah dan pemalsuan bukti.
18. Karyawan dapat melihat riwayat koreksi sendiri. Koreksi historis tidak membuka kembali laporan lama.
19. Operator boleh membuat, mengedit identitas, menonaktifkan dan mengaktifkan kembali akun Admin dan Employee.
20. Hanya Super Admin boleh mengubah peran akun. Perubahan peran sendiri dilarang.
21. Dilarang menonaktifkan diri. Lindungi Super Admin aktif terakhir dari deaktivasi dan demosi, termasuk operasi bersamaan.
22. Pemulihan Super Admin harus memakai perintah Artisan teraudit melalui akses server resmi.
23. Profil Employee wajib memiliki divisi, jabatan, tanggal bergabung dan kode otomatis.
24. Akun Employee dengan profil belum lengkap atau diarsipkan hanya dapat login, melihat pemberitahuan, memperbarui status akses dan keluar.
25. Gunakan deaktivasi akun dan pengarsipan profil yang bisa dipulihkan. Dilarang menghapus permanen.
26. Profil lama Admin dan Super Admin beserta relasi historisnya dipertahankan dan dikecualikan dari populasi Employee aktif.
27. Sesi autentikasi berakhir paling lambat 24 jam sejak login. Refresh tidak memperpanjang batas absolut.
28. Operator dan Super Admin dapat mengubah email login dan mereset tautan Google Admin dan Employee, dengan konfirmasi dan audit. Hanya Super Admin berwenang atas akun istimewa.
29. Recovery Google Super Admin dengan mengganti email telah digantikan oleh reset kata sandi melalui Artisan teraudit.
30. Pertahankan dual sampai akses istimewa terbukti, backup dan recovery siap serta cutover hybrid disetujui terpisah. Credentials tetap tersedia khusus Super Admin setelah transisi.
31. Pertahankan hash password lama untuk rollback terkendali. Penghapusan memerlukan stabilitas dan persetujuan terpisah.
32. Izinkan sesi beberapa perangkat secara bersamaan. Logout hanya mencabut token sesi terkait. Perubahan otoritas akun mencabut seluruh token target.
33. Super Admin baru menerima kata sandi sementara acak dan wajib menggantinya saat login pertama. Migrasi tidak mengubah kata sandi permanen Super Admin lama.
34. Pemulihan kata sandi Super Admin hanya melalui Artisan di server resmi. Kata sandi pengganti bersifat sementara.
35. Promosi menjadi Super Admin membuat kata sandi sementara baru, menghapus tautan Google dan mencabut semua sesi.
36. Demosi dari Super Admin membutuhkan alamat Google terdaftar yang memenuhi syarat, reset tautan dan pencabutan semua sesi. Login berikutnya wajib Google.
37. Tautan Google Super Admin lama dihapus hanya dalam transisi terkendali, disetujui dan teraudit.
38. Credentials Super Admin wajib menerapkan kata sandi kuat, pembatasan laju serta audit autentikasi.

Di luar cakupan termasuk alur permohonan dan persetujuan karyawan, setengah hari, saldo cuti, penggajian, shift, lembur dan sinkronisasi libur otomatis.

## 2. Audit implementasi

| Titik inspeksi | Perilaku dan risiko kompatibilitas |
|---|---|
| backend/app/Models/User.php, migrations, AuthController, LoginRequest, AuthRepository, routes/api.php | Role string default employee, email unik, password wajib. Login publik memeriksa email, hash dan akun aktif, menghapus semua token lalu menerbitkan auth_token. Logout menghapus token saat ini. config/sanctum.php memakai guard web dan expiration null. |
| RoleMiddleware dan use case | Daftar tiga role dan pemeriksaan aktif di middleware. /api/user hanya auth:sanctum, sehingga pencabutan harus mencakup jalur ini juga. /api/auth/me memuat employee.division. Kepemilikan foto, laporan dan catatan perlu tetap diperiksa per objek. |
| StoreEmployeeUseCase, request dan EmployeeRepository | Satu transaksi membuat User lalu Employee dan menghasilkan kode EMP dari ID berpading. Update menyentuh atribut akun. Delete memanggil delete pada user. employees.user_id unik wajib dengan cascade. Penghapusan dapat merusak histori. |
| frontend_v2/lib/auth.ts, proxy.ts, lib/api/bff*.ts, app/api/bff/auth | Credentials server langsung ke /api/auth/login. JWT NextAuth 8 jam memuat laravelAccessToken dalam cookie terenkripsi. Sesi publik menyaring token. BFF eksplisit me/logout, validasi input dan streaming foto privat. Proxy memeriksa keberadaan token. |
| useMe, useLogout, (admin)/layout.tsx, dashboard/page.tsx, lib/navigation.ts dan sidebar.tsx | Tiga peran dikenal. Cache auth/me dan pembersihan saat logout perlu dilengkapi isolasi saat ganti sesi. Guard UI saja tidak cukup. |
| RecordAttendanceUseCase dan repository | Satu baris per employee_id dan tanggal. Waktu server, lokasi dan foto ber-watermark diproses sebelum transaksi. checked_in atau completed, durasi turunan. Bukti nullable perlu dibedakan dari input manual. |
| Work Schedule, DailySchedule, routes/console.php | work_schedules id 1 memuat jam mulai dan selesai WIB, awal 09.00–16.00. daily_schedule_snapshots per tanggal menyimpan jam. Capture tengah malam, perubahan jadwal dan check-in. Tidak ditemukan work_schedule_days dalam kode dan migrasi yang diperiksa. |
| DailyReportUseCase dan DailyReportRepository | Transaksi penulisan milik sendiri, check-in wajib, check-out tidak mengunci. Hari ini memakai jadwal aktif, historis memakai snapshot atau unknown. Unik karyawan dan tanggal. Monitoring memfilter populasi Employee aktif secara default, termasuk filter divisi, akun dan status. |
| ActivityLogService | Menyimpan aktor, subjek, properti, IP dan user-agent. Jalur snapshot atribut penuh berisiko membocorkan data. Gunakan daftar izin bidang dan pisahkan audit bisnis dari telemetri. |

## 3. Phase 4.7A · RBAC dan profil

| Akses | Operator | Super Admin | Admin | Employee siap |
|---|---|---|---|---|
| Workspace | Akun saja | Dashboard bisnis | Dashboard bisnis | Dashboard pribadi |
| Daftar, detail, daftar baru, nama/email, aktivasi akun | Admin dan Employee | Semua peran | Tidak | Tidak |
| Ganti role | Tidak | Selain diri | Tidak | Tidak |
| Profil, arsip, pemulihan dan divisi | Tidak | Ya | Ya | Tidak |
| Jadwal kerja | Tidak | Baca dan ubah | Baca | Baca |
| Absensi, foto privat dan laporan | Tidak | Monitoring | Monitoring | Milik sendiri |
| Catatan laporan | Tidak | Tambah dan ubah/hapus milik sendiri | Sama | Baca pada laporan sendiri |

Operator tidak punya akses teknis aktif hingga 4.7C. Employee belum siap mengikuti aturan 24. Minimal akun aktif dengan role employee, relasi unik, kode dan jabatan tidak kosong, division_id dan join_date terisi, archived_at kosong. Hak baca Employee tetap berbasis kepemilikan. Pengelola profil hanya mendapat pencarian kandidat aktif yang belum memiliki profil, termasuk larangan menautkan ulang profil terarsip. Admin tidak dapat menulis nama akun, email, kata sandi, status, peran atau mengganti user_id.

- Dalam mode credentials dan dual, registrasi memerlukan password. Browser pengelola membuat 18 byte acak melalui Web Crypto, menampilkan nilai tersamar yang bisa dibuka saat pendaftaran. Simpan sementara di pengelola kata sandi, sampaikan secara privat kepada pemilik terverifikasi setelah sukses. API hanya menerima kata sandi saat pendaftaran, menyimpan hash dan tidak mengembalikan kata sandi. Tidak ada reset publik, kedaluwarsa otomatis khusus kata sandi awal atau kewajiban ganti saat login. Pengelola yang memegang rahasia awal merupakan risiko transisi. Jangan mempromosikan akun tanpa memverifikasi kendali kredensialnya.
- Semua mutasi akun diserialkan dengan kunci baris tunggal dalam transaksi. Periksa kembali aktor, bearer dan target terkunci. Cegah perubahan sendiri sesuai aturan 20–21. Mutasi identitas, peran dan status mencabut seluruh token target. Setiap login mendapat sesi independen sesuai bagian 4. Role JWT tidak memberi izin API. Status profil dibaca lewat auth/me. Logout, 401 dan PROFILE_INCOMPLETE memicu penanganan sesi atau pemeriksaan ulang. Perubahan oleh pengguna lain terlihat setelah refresh, fokus atau polling tab aktif 30 detik.
- Perubahan role tidak mengubah profil. Transisi ke Employee tanpa profil siap langsung membatasi akses. Arsip memblokir operasi Employee tanpa mengubah status aktif akun. Restorasi tidak mengaktifkan akun nonaktif. Tidak ada penghapusan bukti. Riwayat melalui daftar rekaman account_status=all dan detail pengelola. Monitoring menggunakan kohor saat ini. Tidak tersedia snapshot keanggotaan historis sehingga angka lama tidak membuktikan peran pada hari tersebut.
- Audit transaksi mencatat account.create, update, deactivate, reactivate, role, recover serta employee.created, updated, archive dan restore. Event mutasi menyimpan aktor, target dan perubahan yang diizinkan. No-op tidak menghasilkan event tambahan.

### Pemulihan server

Batasi shell melalui otorisasi OS individual. Di hybrid hanya reset kata sandi interaktif bagian 4 diizinkan. Perintah reaktivasi lama berlaku pada mode sebelumnya.

## 4. Phase 4.7B · Implementasi dan gerbang aktivasi

NextAuth 4.24.15 menggunakan penyedia Google bawaan dengan authorization code, state, PKCE S256, nonce dan scope openid, email, profile. Registrasi publik tidak tersedia. Lihat [batas kepercayaan](ARCHITECTURE.md), [kontrak](API.md) dan [migrasi](DATABASE.md). Mode final adalah google. Status implementasi dan verifikasi aktual ada di [PROGRESS](PROGRESS.md).

- NextAuth mencatat nonce yang dihasilkan sebelum mengembalikan URL otorisasi. Laravel memeriksa bukti Google secara independen menggunakan firebase/php-jwt 7.3.1, kunci publik Google, tanda tangan RS256, issuer, client ID tunggal, azp bila ada, iat, exp, sub, nonce dan email_verified. Jam server harus sinkron. Hanya alamat Gmail atau klaim domain Workspace sah yang diterima.
- Google tidak membuat User. Login pertama menautkan sub unik ke satu akun aktif dengan email terdaftar yang cocok. Login berikutnya memerlukan email dan sub yang sama. Nama, peran dan profil tetap berasal dari Laravel. Perubahan akun saat autentikasi mengharuskan percobaan baru.
- Setiap perangkat memiliki sesi Sanctum terpisah. Batas absolut 24 jam berlaku pada JWT, BFF, resolusi sesi dan token. Keluar dari satu sesi tidak mencabut perangkat lain. Perubahan nama, peran, aktivasi, email, reset dan pemulihan yang mengubah data mencabut semua token akun terkait. Token lama tidak dipulihkan.
- Perubahan email dan reset tautan adalah operasi terpisah dari edit nama. Keduanya menghapus sub, waktu tautan dan verifikasi email. Larang penggantian identitas sendiri dan hilangnya Super Admin aktif terakhir yang tertaut melalui pengelolaan web. Verifikasi pemilik secara organisasi sebelum konfirmasi. Login berikut menggunakan Google untuk menautkan ulang. Hash lama masih bisa digunakan dengan alamat baru selama dual jika password diketahui. Jangan gunakan dual sebagai solusi permanen untuk kompromi kredensial.

### Hybrid 4.7B.2.2

Kebijakan 38 keputusan di atas berlaku. Prosedur sebelumnya untuk cutover Google-only dan recovery Super Admin dengan penggantian email tidak berlaku untuk hybrid. Lihat [prosedur terkontrol](ARCHITECTURE.md#hybrid-4722), [API](API.md) dan [migrasi](DATABASE.md). Izin pengelola akun dan pemisahan profil tetap berlaku.

## 5. Phase 4.7C · Observabilitas minimum

Pilih [instrumentasi Next.js](https://nextjs.org/docs/app/guides/instrumentation) dan middleware Laravel dengan penghitung serta histogram per menit di penyimpanan bersama terbatas. Gunakan log tersanitasi untuk diagnosis terbatas dan /up untuk liveness. [Laravel Pulse](https://laravel.com/docs/12.x/pulse) berguna untuk diagnosis query dan job, tetapi memerlukan evaluasi recorder, privasi, storage dan otorisasi terpisah. Tunda Pulse dan tracing OpenTelemetry sampai ada kebutuhan korelasi lintas layanan yang terukur.

| Metrik usulan | Definisi |
|---|---|
| Page views | Satu navigasi halaman selesai termasuk SPA, tanpa prefetch, polling dan render ulang. Deduplikasi event singkat. |
| Pengunjung unik | Estimasi per hari WIB lewat ID acak pihak pertama berumur sehari jika disetujui. Tanpa persetujuan tampilkan tidak tersedia. |
| Pengguna aktif | Akun unik dengan aktivitas interaktif terautentikasi per hari WIB, HMAC berotasi harian. Jangan menjumlahkan unik harian sebagai unik bulanan. |
| API dan error | Hitung request selesai per lapisan dan template rute. Gunakan Laravel sebagai total API, pisahkan BFF untuk menghindari hitung ganda. Rasio 5xx dan timeout unik terhadap seluruh request lapisan itu. Pisahkan 4xx dan kegagalan login. |
| Latensi | p50, p95 dan p99 dari gabungan bucket durasi server per rute dan interval. Tampilkan volume, tanpa merata-ratakan persentil. |

Usulan simpan bucket menit 7 hari dan jam 90 hari, hapus penanda unik setelah agregasi harian. Batasi kardinalitas label, kuota penulisan, sampling error dan pruning otomatis. Jangan simpan IP, identitas langsung, query string, body, cookie, koordinat, foto, exception mentah atau alasan bisnis. Pisahkan hak baca Operator dan akses infrastruktur. Kegagalan metrik tidak menghambat transaksi.

Probe internal ber-timeout memeriksa Next, BFF, Laravel, DB, cache dan storage. Catat heartbeat scheduler per menit serta sukses terakhir snapshot tengah malam WIB. Tampilkan kedaluwarsa atau tidak diketahui saat probe gagal. Contoh ambang awal berupa heartbeat hilang tiga interval, snapshot belum sukses 00.10, 5xx >5% pada ≥100 request/5 menit atau p95 >2 detik dua jendela. Gunakan cooldown dan status pulih. Monitoring internal tidak mendeteksi sendiri seluruh stack mati.

## 6. Phase 4.7D.1 · Kalender dan konsistensi transaksi

- D.1 memakai versi mingguan efektif dan tanggal libur unik. WorkCalendar::resolve mengembalikan date, scheduled_working_day, company_holiday, effective_working_day dan holiday_name. Libur mengalahkan jadwal.
- Pilihan implementasi menggantikan usulan aktivasi besok dan snapshot kalender tambahan. Perubahan mingguan berlaku hari ini WIB hingga versi berikutnya. Hari libur hari ini dan mendatang dapat dikelola. Tanggal lampau terkunci. Perubahan pada hari yang sama dicatat di log. Laporan terkirim, snapshot jam dan tenggat saat pengiriman tetap utuh. Sebelum versi pertama, klasifikasi kalender tidak diketahui dan aturan laporan lama tetap digunakan.
- Mutasi menggunakan lock baris jadwal global yang juga dipakai penulisan laporan. Berikut ini tetap rancangan untuk integrasi izin mendatang.
- Pratinjau perubahan terhadap seluruh rentang izin mendatang termasuk tanggal yang sebelumnya dikecualikan. Tolak perubahan yang menggeser tanggal efektif dengan konflik terstruktur. Minta pembatalan dan penerbitan ulang eksplisit, validasi ulang absensi dan overlap. Untuk rentang yang sedang berjalan, blokir perubahan sampai pemisahan bagian mendatang disetujui. Jangan menulis ulang bagian historis.
- Usulan urutan kunci seragam MySQL untuk seluruh penulis termasuk scheduler, laporan dan pengaturan jam. Ambil guard kalender bersama untuk operasi biasa, eksklusif untuk revisi, lalu jadwal/snapshot tanggal berurutan, employee berdasarkan ID, izin, absensi dan laporan. Kunci induk melindungi baris yang belum ada. Selaraskan jalur lama sebelum aktivasi. Validasi ulang tanggal WIB, versi, otorisasi, konflik dan batas waktu di transaksi. Retry deadlock terbatas dengan kunci idempotensi. Audit gagal berarti rollback. Uji kontensi sebelum rilis.

## 7. Phase 4.7D.2 · Izin

Implementasi aktual menggunakan tanggal reservasi nullable dengan indeks unik dan snapshot per versi, termasuk hari yang dikecualikan. Perubahan mingguan atau hari libur ditolak jika mengubah tanggal efektif izin aktif. Edit tidak memindahkan pemilik. Setiap edit dan pembatalan menyertakan alasan serta versi terakhir. Rentang historis tanpa versi kalender ditolak. Rincian skema dan kontrak aktual ada di DATABASE.md dan API.md. Butir berikut merupakan rancangan awal.

- employee_leaves(id, employee_id FK, category permission/sick/leave, start_date, end_date, reason, confirmed_by FK users, confirmed_at, cancelled_by, cancelled_at, cancellation_reason, version). Rentang inklusif terurut. Indeks employee_id dan rentang. Simpan waktu audit dalam UTC dan tanggal bisnis WIB.
- employee_leave_days(leave_id, employee_id, date, calendar_version_id, cancelled_at), FK gabungan ke induk yang sama, unik leave_id/date. Indeks unik MySQL pada employee_id dan kolom turunan active_date berisi date saat aktif atau NULL setelah batal. Pertahankan detail historis. Durasi adalah jumlah tanggal efektif saat konfirmasi.
- Resolusi rentang lampau, hari ini dan mendatang memakai snapshot atau versi yang terbukti. Tolak klasifikasi tidak diketahui sampai ada keputusan historis, rentang tanpa tanggal efektif, overlap efektif dan setiap absensi pada tanggal efektif termasuk check-in saja atau manual. Gagalkan seluruh transaksi. Absensi pada hari yang dikecualikan tidak konflik.
- Periksa izin sebelum pemrosesan foto dan ulangi di transaksi check-in. Bersihkan unggahan sementara bila kalah balapan. Jangan mengubah bukti yang sudah tersimpan. Pembatalan mengunci induk dan detail, mencatat aktor, waktu dan alasan, melepaskan reservasi serta menambah event audit atomik. Usulkan alasan wajib untuk semua pembatalan. Cegah pembatalan ganda.
- Admin dan Super Admin melihat monitoring. Karyawan hanya melihat riwayat sendiri. Kalender dan matriks tujuh hari membedakan izin, libur, belum ada rekaman dan kehadiran aktual. Sembunyikan alasan dari ringkasan.

## 8. Phase 4.7E · Koreksi

ID absensi dan pasangan unik karyawan/tanggal dipertahankan. Riwayat attendance_corrections bersifat append-only dengan versi unik per absensi. Lihat API.md untuk kontrak efektif.

- Waktu masuk wajib. Alasan koreksi opsional, menggantikan usulan sebelumnya. Penghapusan jam keluar perlu konfirmasi eksplisit. Pulang boleh kosong untuk rekaman belum lengkap. Tolak waktu di masa depan menurut server, tanggal WIB berbeda, pulang sebelum atau sama dengan masuk, izin efektif, duplikat dan perubahan tanpa selisih. Jangan batasi umur koreksi. Gunakan validasi jadwal yang relevan tanpa mengunci koreksi karena tenggat laporan.
- Kunci sesuai bagian 6, bandingkan version, tolak konflik 409, hitung ulang status dan durasi, simpan event serta ActivityLogService teredaksi dalam transaksi yang sama. Duplikat dan versi usang ditolak. Catat juga event kalender, izin, akun dan relink tanpa rahasia.
- Input manual tidak memiliki bukti buatan. Pertahankan foto, watermark, GPS, alamat dan waktu tangkap asli per sisi. Tandai sisi yang dikoreksi terpisah dari asal rekaman, termasuk bila karyawan kemudian check-out dengan bukti asli. Sajikan kronologi awal → baru, alasan, aktor dan waktu kepada pemilik dan pengelola bisnis. Endpoint foto privat tetap memeriksa akses terpisah.

## 9. Phase 4.7F · Laporan dan dashboard

Keputusan final menggantikan usulan yang memasukkan karyawan tanpa check-in ke penyebut laporan. Kehadiran wajib memakai populasi terfilter pada hari kerja efektif dikurangi Izin, Sakit dan Cuti. Laporan wajib hanya untuk yang sudah masuk dalam kelompok tersebut. Kehadiran sukarela dan laporan opsional pada hari nonkerja dipisahkan. Keduanya memakai persentase null bila tidak ada kewajiban.

- Kewajiban dibedakan dari status kiriman. Izin efektif membebaskan laporan, hari nonkerja tetap memerlukan check-in untuk mengirim dan laporan opsional tidak pernah terlewat. Check-out awal tidak mengubah tenggat. Pengiriman dan perubahan hanya untuk pemilik hari ini sebelum tenggat. Koreksi historis tidak membuka laporan.
- Kalender menggunakan versi tanggal WIB, tenggat menggunakan snapshot yang ada. Klasifikasi kalender yang tidak diketahui tetap legacy. Tidak ada rekonstruksi keanggotaan divisi atau status akun lampau. Monitoring menggunakan profil yang cocok dengan filter saat dibaca.
- Dashboard pengelola memakai absensi hari ini dan minggu, monitoring dan daftar laporan serta riwayat koreksi. Karyawan memakai absensi hari ini, bulan, riwayat absensi, laporan hari ini, riwayat laporan dan riwayat koreksi pribadi. Semua kueri berbatas dan terpisah per akun.

## 10. Kontrak usulan

Relatif terhadap /api Laravel. Gunakan pasangan /api/bff eksplisit untuk UI, allowlist metode, query dan body, no-store untuk respons privat, validasi origin dan proteksi CSRF. Tidak ada proxy generik.

| Fase | Metode dan resource |
|---|---|
| A | Implementasi aktual di [API.md](API.md). |
| B | Lihat [API.md](API.md) untuk rute internal dan aksi identitas yang tersedia. |
| C | GET operator/metrics dan operator/health dengan rentang terbatas, bucket dan freshness. |
| D.1 | GET/PUT work-calendar/weekly, GET/POST work-calendar/holidays, PATCH/DELETE work-calendar/holidays/{id}. Jam tetap melalui work-schedule. Pratinjau konflik izin belum diimplementasikan. |
| D.2 | GET/POST leaves, GET leaves/preview, GET/PUT leaves/{id}, POST leaves/{id}/cancel, GET leaves/{id}/attachment. GET pribadi dibatasi Laravel sesuai pemilik. |
| E | POST attendance-corrections dengan employee_id, date, waktu, alasan dan versi. GET attendance-corrections dan my/attendance-corrections berpaginasi. |
| F | Perluas attendances/monitoring, keluarga attendances/my-attendance, my/daily-reports dan daily-reports/monitoring dengan klasifikasi, obligation, submission_state, can_submit, deadline, revisi dan ringkasan wajib. |

401 sesi invalid, 403 aksi terlarang, 404 objek di luar cakupan, 409 benturan versi/tanggal, 422 validasi dan 429 pembatasan. Gunakan envelope lama dan kode alasan stabil tanpa membocorkan akun. Uji kontrak lama sebelum perubahan destruktif.

## 11. Urutan rilis dan pemulihan

1. Sebelum penerapan A, verifikasi skema MySQL nyata, cascade, akun istimewa aktif, email bertabrakan setelah normalisasi, profil lintas peran, histori, snapshot kosong dan pemulihan cadangan di lingkungan terisolasi. Buat baseline jumlah serta ID. Jangan menghapus atau menggabungkan akun otomatis.
2. Migrasi A dan B berurutan. Password wajib saat registrasi credentials dan dual, nullable saat google.
3. Terapkan mekanisme pengikatan terverifikasi dan gerbang persetujuan bagian 4.
4. C bergantung pada guard A dan identitas B. D.1 membekukan kalender sebelum D.2. E berbagi penguncian dan validasi D.2. F mengaktifkan seluruh pembaca yang sudah kompatibel. Jangan aktifkan kalender, izin atau koreksi untuk pengguna sebelum penegakan laporan dan monitoring konsisten. Phase 4.8 setelah persetujuan terpisah.
5. Gunakan migrasi aditif, backfill bertahap idempoten, rekonsiliasi ID, jumlah, bukti dan versi sebelum memasang constraint. Saat gagal, hentikan penulisan terkait, pertahankan data baru dan audit, pulihkan pembaca kompatibel atau mode pemeliharaan. Jangan kembali ke CRUD cascade, password publik, akses tanpa policy atau klien yang mengabaikan izin. Cabut sesi terdampak, pulihkan binding melalui prosedur terverifikasi dan lakukan perbaikan maju. Uji restore terisolasi sebelum tindakan pemulihan produksi.

## 12. Skenario penerimaan yang direncanakan

| Area | Pengujian wajib |
|---|---|
| A | Matriks empat peran via UI, BFF dan Laravel langsung, target terlarang, foto privat, injeksi bidang akun, dua profil simultan, akun tanpa profil, arsip, dua deaktivasi terakhir bersamaan dan isolasi cache. |
| B | Gmail dan Workspace, akun asing/nonaktif, email tidak verified, sub berubah, aud/iss/nonce salah, replay paralel, rotasi kunci, expiry, logout, relink, bootstrap, bypass Credentials dan inspeksi browser/log untuk token. |
| C | SPA vs prefetch, polling, deduplikasi unik, bucket p95, trafik nol, heartbeat terputus, probe timeout, retensi, sanitasi dan penolakan akses bisnis. |
| D.1 | Senin–Jumat awal, Sabtu dijadikan hari kerja oleh Super Admin, larangan Admin, CRUD libur, check-in/out akhir pekan dan libur, batas tengah malam WIB, scheduler terlambat, perubahan versi dan snapshot historis. |
| D.2 | Satu hari, Jumat–Selasa dengan Senin libur menghasilkan dua tanggal efektif pada kalender awal, nol hari, overlap, absensi lama, blokir dan pembatalan historis beserta audit. Uji revisi kalender, izin dan check-in bersamaan pada MySQL. |
| E | Buat data lama tanpa bukti, koreksi satu atau kedua waktu, masa depan, urutan salah, konflik izin, double submit, race check-out, kegagalan audit, bukti asli tetap identik dan riwayat lintas pemilik ditolak. |
| F | Opsional tanpa/dengan check-in, sebelum/tepat/setelah batas, perpanjangan hari ini, izin retroaktif dan pembatalan, laporan terkirim utuh, koreksi lama tetap terkunci, unknown, rasio campuran dan nol wajib, pagination serta refetch lintas akun. |

## 13. Keputusan yang masih memerlukan persetujuan

- Sebelum cutover B, lengkapi bukti OAuth Google nyata, otorisasi lingkungan dan rencana revokasi sesi. Penghapusan hash tetap membutuhkan persetujuan tersendiri.
- Sebelum C, setujui privasi pengunjung unik, retensi, ambang dan penerima peringatan.
- Sebelum D/E, tetapkan penanganan tanggal lama tanpa kalender terverifikasi, pembatalan sebagian rentang berjalan, alasan pembatalan nonhistoris, retensi audit dan visibilitas alasan sensitif.
- Sebelum F, sahkan populasi wajib termasuk yang belum check-in, aturan filter rasio dan penyajian revisi histori. Hari nonkerja, libur dan pembebasan izin sudah diputuskan.

## Koreksi DOC-03

Ketentuan lama tentang laporan opsional pada hari nonkerja telah digantikan. Masuk sukarela pada hari libur menimbulkan kewajiban laporan. Gunakan [aturan terkini](shared/BUSINESS_RULES.md).
