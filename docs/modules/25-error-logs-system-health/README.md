# MOD-25 · Error Logs dan System Health

APPROVED · PARTIAL · NOT_VERIFIED

Dua menu terpisah untuk mendeteksi gangguan dan memulihkan layanan. Hanya Operator. SA, Admin dan Employee hanya menerima pesan aman beserta kode referensi atau pengumuman pemeliharaan. Tanpa ketergantungan wajib pada Sentry atau layanan berbayar, terminal bebas, editor SQL atau akses Docker socket.

## Error Logs

- OPS-FR-001 — Terima gangguan dari Next.js client dan server, BFF, Laravel, database, autentikasi, penyimpanan, worker, scheduler, WebSocket, Web Push dan integrasi API eksternal. Severity Critical, Error, Warning atau Info. Kegagalan validasi biasa dikecualikan.
- OPS-BR-001 — Sanitasi sebelum menyimpan. Jangan catat sandi, token, cookie, ID sesi mentah, APP_KEY, rahasia autentikasi, kredensial database, isi environment, foto privat, dokumen medis, GPS mentah, request body penuh atau konten bisnis privat. Stack trace tersanitasi hanya untuk Operator. Monitoring runtime tidak otomatis mendeteksi gangguan interaksi visual Safari.
- OPS-FR-002 — Kelompokkan galat ekuivalen memakai fingerprint aman ternormalisasi. Pertahankan jumlah, kejadian pertama dan terakhir serta jumlah pengguna terdampak. Sediakan kartu ringkasan, tren, distribusi sumber, pencarian termasuk request ID, filter tanggal, severity, modul, sumber dan status serta pengguna terdampak seminimal mungkin.
- OPS-BR-002 — Operator dapat mencatat penanganan dan mengubah status Baru, Sedang Ditangani, Selesai, Diabaikan atau Terjadi Kembali. Kejadian asli tetap utuh. Jika galat selesai berulang, buka kembali sebagai Terjadi Kembali. Audit perubahan penting.

Galat → sanitasi → kelompokkan dan perbarui jumlah → indikator realtime → Operator membuka Sheet Informasi, Stack trace, Riwayat kejadian dan Riwayat penanganan → catat tindakan. Peringatan penting ke Operator melalui MOD-20 dengan deduplikasi. Jika penyimpanan gagal jangan jatuh ke pencatatan payload mentah.

## Bukti dan dependensi

[MonitoringRepository](../../../backend/app/Repositories/MonitoringRepository.php) mengagregasi galat per rute, [Health](../../../backend/app/Services/Monitoring/Health.php) memeriksa antara lain database, cache, scheduler dan penyimpanan privat. [MonitorSchedule](../../../backend/app/Services/Monitoring/MonitorSchedule.php) menjalankan tick dan prune dengan batas 30 hari pada jalur pembersihan yang diperiksa. Belum membuktikan histori penanganan, seluruh retensi baru atau kontrol maintenance. Lihat [kontrak dan ambang](../../architecture/OBSERVABILITY.md). Dependensi MOD-19–21, MOD-24, MOD-26–27 dan [antrean](../../architecture/QUEUE_SCHEDULER.md).

OPS-TC-001 — Kirim dua kejadian ekuivalen dengan ID berbeda. Harapkan satu grup, dua kejadian, hitungan pengguna unik dan tanpa rahasia. Selesaikan lalu ulangi. Tolak perubahan kejadian asli dan akses E.

Ikuti [keamanan operasi](../../architecture/SECURITY.md), [retensi](../../shared/FILE_STORAGE.md), [UI teknis](../../DESIGN_SYSTEM.md), [penerima notifikasi](../20-notifications/README.md) dan [GAP-25](../../development/IMPLEMENTATION_GAPS.md).

## System Health

- OPS-FR-003 — Tampilkan status aplikasi, uptime, CPU, RAM, disk, pemakaian dan batas PID, kesehatan database, latensi API, WebSocket, queue dan scheduler. Status Operational, Degraded, Down, Maintenance atau Unknown. Pisahkan metrik total VPS dari container Alego saja. Pantau Next.js, Nginx backend, Laravel PHP-FPM, MySQL, Scheduler, Queue Worker, Reverb, Private Storage, Reverse Geocoding dan Web Push. Sumber belum tersedia diberi Unknown.
- OPS-FR-004 — Queue memuat pending, processing, failed, completed, rata-rata waktu proses dan pekerjaan tertua yang menunggu. Retry hanya satu pekerjaan yang dinyatakan aman, idempoten, dengan validasi otorisasi ulang, konfirmasi dan audit. Blokir retry massal dan proses paralel yang berbenturan.
- OPS-FR-005 — Untuk scheduler sajikan nama pekerjaan, jadwal yang diharapkan, eksekusi terakhir, hasil, jadwal berikut dan indikator terlewat. Untuk WebSocket sajikan koneksi, pengguna terhubung unik, jumlah reconnect, kegagalan koneksi dan pengiriman event serta waktu event terakhir tanpa payload privat.
- OPS-FR-006 — Mode pemeliharaan manual dari dasbor Operator. Judul, pesan, waktu mulai yang diumumkan dan perkiraan selesai harus valid dan berurutan. Banner lebih awal, notifikasi aplikasi dan Push opsional untuk pengguna terdampak. Operator mengaktifkan dan menonaktifkan secara eksplisit dengan konfirmasi serta audit. Tidak ada aktivasi otomatis berdasarkan waktu.

### Alur aman pemeliharaan

Umumkan → periksa akses pemulihan dan jalur monitoring terbatas Operator → tinjau transaksi aktif → konfirmasi manual → pantau → verifikasi layanan → buka kembali dan audit. Cegah aktivasi bila jalur pemulihan tidak tersedia. Jangan mengunci seluruh akses Operator. PROPOSED — Beri waktu menyelesaikan absensi dan laporan yang sedang berjalan, hentikan penerimaan mutasi baru saat transisi, pertahankan draf dan periksa hasil transaksi sebelum retry. Jangan menciptakan jam atau kiriman fiktif. Bila akses web terkunci ikuti [prosedur darurat](../../../DEPLOYMENT.md).

### UI dan penerimaan

Kedua menu menggunakan kartu responsif, grafik, DataTable dan Sheet detail. Filter seluler Bottom Sheet. Skeleton konsisten, kosong sesuai filter, sumber gagal menampilkan waktu data terakhir dan retry. Validasi filter dan status di server. Retensi mengikuti matriks bersama.

- OPS-TC-002 — Putus sumber metrik, uji Unknown dan data usang. Dua pemirsa harus memakai sampel yang sama. Tolak akses lintas aplikasi dan retry yang tidak aman atau ganda.
- OPS-TC-003 — Uji banner dan jam mulai tanpa aktivasi otomatis, absensi dan laporan dalam proses, akses Operator terbatas serta pemulihan saat UI gagal di lingkungan terisolasi.

NEEDS_VERIFICATION untuk pemetaan status lama, kolektor, ambang dan penyedia uptime. NEEDS_CLARIFICATION untuk perlakuan tenggat bisnis yang terlewat selama maintenance.
