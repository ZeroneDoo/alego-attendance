# Alego — Checklist rilis Phase 4

Belum diverifikasi di produksi. Centang hanya setelah pemeriksaan pada lingkungan tujuan. Jangan salin nilai rahasia ke laporan.

## Konfigurasi

- [ ] Laravel menggunakan APP_ENV, APP_URL, APP_KEY yang stabil dan APP_DEBUG nonaktif. Verifikasi DB_CONNECTION, DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD, CACHE_STORE, SESSION_DRIVER dan FILESYSTEM_DISK terhadap target. Pastikan konfigurasi efektif sesudah cache dimuat.
- [ ] Laravel dan Next.js memakai AUTH_MODE=hybrid, GOOGLE_CLIENT_ID yang sama dan AUTH_EXCHANGE_SECRET bersama dari minimal 32 byte acak. Simpan hanya di server.
- [ ] Next.js memiliki NEXTAUTH_SECRET, NEXTAUTH_URL HTTPS publik, GOOGLE_CLIENT_SECRET dan LARAVEL_API_URL tepercaya tanpa /api. Gunakan TLS lintas host. Daftarkan URI persis `https://<host-frontend>/api/auth/callback/google` pada klien web Google.
- [ ] Uji login dan penolakan metode sebaliknya. Super Admin hanya Credentials. Operator, Admin dan Employee hanya Google dengan akun aktif terdaftar. Verifikasi logout, pencabutan sesi, isolasi cache antar akun dan akses pemulihan Super Admin. Jika beralih dari dual, ikuti prosedur prepare-hybrid di ARCHITECTURE.md dengan persetujuan tersendiri.

## Data dan operasi

- [ ] Pastikan identitas database MySQL dan periksa `php artisan migrate:status`. Catat jumlah baris penting. Cadangkan database dan media secara privat, verifikasi checksum serta pemulihan terisolasi. Tinjau dan terapkan hanya migrasi tertunda yang disetujui. Bandingkan ulang status, skema, jumlah dan relasi.
- [ ] Pastikan proses Laravel dapat membaca dan menulis penyimpanan privat. Foto absensi, bukti koreksi dan lampiran izin harus ditolak tanpa otorisasi. Periksa jalur avatar publik secara terpisah.
- [ ] Dari backend periksa `php artisan schedule:list`. Jalankan `php artisan schedule:run` tiap menit melalui penjadwal server. Untuk lokal gunakan `php artisan schedule:work`. Verifikasi snapshot pukul 00.00 WIB.
- [ ] Periksa MONITORING_ENABLED, heartbeat tiap menit, agregasi, anomali dan akses khusus Operator. Periksa tugas retensi tiap lima menit dengan batas 30 hari untuk metrik teknis.
- [ ] Verifikasi HTTPS, izin kamera dan lokasi di perangkat fisik, pengambilan ulang dan keterbacaan watermark. Periksa ATTENDANCE_NOMINATIM_URL dan ATTENDANCE_NOMINATIM_USER_AGENT serta tampilan koordinat saat alamat tidak tersedia.

## QA manual tersisa

- [ ] Buka Analitik Trafik sebagai Operator dengan tab aktif. Catat GET sukses dan waktu pembaruan. Putus jaringan hingga kueri kedaluwarsa, pulihkan dan catat peristiwa online, visibilitas, respons dan waktu pembaruan selama dua interval. Pastikan data pulih tanpa muat ulang. Ulangi dengan tab tersembunyi lalu kembali fokus. Bedakan jeda polling dari refetch saat koneksi pulih.
- [ ] Periksa pergantian WIB, tenggat dipersingkat, laporan opsional, snapshot, benturan izin, filter, pagination dan akses foto lintas akun. Snapshot tidak dapat merekonstruksi keanggotaan divisi yang tidak pernah disimpan.
- [ ] Selesaikan pemeriksaan perangkat, tampilan dan kinerja tersisa dalam [QA frontend](COMPREHENSIVE_FRONTEND_QA.md). OIDC sintetis belum membuktikan OAuth nyata. Beban produksi belum diukur. Lihat [QA backend](COMPREHENSIVE_BACKEND_QA.md).

## Pemulihan

- [ ] Jika login, hak akses atau integritas data gagal, hentikan rilis dan batasi penulisan. Cocokkan versi aplikasi sebelumnya dengan skema dan konfigurasi kedua layanan. Jangan otomatis mengaktifkan dual, kredensial lama atau sesi yang dicabut. Akun Google dapat tidak memiliki sandi.
- [ ] Pulihkan data hanya setelah persetujuan dan rekonsiliasi perubahan sejak backup. Periksa kembali pencabutan sesi, autentikasi, relasi dan media sebelum membuka akses.
