# Arsitektur

Ikuti [arsitektur aktif](../ARCHITECTURE.md) dan [deployment](../../DEPLOYMENT.md). Telusuri perubahan dari tampilan melalui BFF hingga transaksi Laravel.

## Inventaris DOC-03

Metadata lokal backend/vendor/composer/installed.json menunjukkan Laravel 12.77.0 dan Sanctum 4.3.3. Metadata paket terpasang frontend_v2/node_modules menunjukkan Next.js 16.4.5, NextAuth 4.24.15, TanStack Query 5.107.1, TanStack Table 8.21.3, radix-ui 1.10.1, Tailwind CSS 4.3.4, lucide-react 1.69.0, Motion 15.0.3, Recharts 3.10.1, @dnd-kit/core 6.3.1 dan Sonner 2.0.8. [Konfigurasi shadcn](../../frontend_v2/components.json) memakai new-york. CLI shadcn, laravel-echo, pusher-js dan paket Reverb tidak ditemukan pada pemeriksaan instalasi lokal tersebut.

[Compose](../../docker-compose.yml) merujuk MySQL 8.4 dan nginx:1.30-alpine. Versi mesin Compose dan proses produksi tidak diverifikasi. Tetap satu perusahaan. Gunakan [realtime](REALTIME.md), [queue dan scheduler](QUEUE_SCHEDULER.md), [PWA dan Push](PWA_PUSH.md) serta [ekspor](EXPORT.md) sesuai statusnya.

## DOC-04 · Operasi

Versi lokal di atas diperiksa kembali dari metadata instalasi. Tag image tidak membuktikan versi produksi. Scheduler sudah didefinisikan, sedangkan Reverb, Echo, worker, Push dan PWA tetap rencana sampai ada verifikasi. Rujuk [observabilitas](OBSERVABILITY.md), [pemulihan](RECOVERY.md), [penyimpanan](STORAGE.md) dan [batas keamanan](SECURITY.md).
