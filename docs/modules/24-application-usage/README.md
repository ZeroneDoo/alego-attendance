# MOD-24 · Application Usage

APPROVED · PARTIAL · NOT_VERIFIED

Bantu Operator memahami penggunaan teknis dan sesi bermasalah. Hanya Operator membaca statistik dan mengelola sesi terpilih. SA, Admin dan Employee tidak memiliki akses laporan ini. Tanpa ekspor awal, pengawasan individu, penilaian produktivitas, peringkat atau inspeksi isi bisnis.

## Target dan data

- USG-FR-001 — Kartu pengguna online, pengguna aktif unik, total sesi, estimasi durasi aktif, kunjungan halaman dan pengguna unik PWA standalone. Standalone menunjukkan penggunaan terdeteksi, bukan jumlah instalasi. Grafik tren pengguna aktif, jam puncak WIB, modul tersering, distribusi perangkat, browser serta browser dibanding standalone.
- USG-FR-002 — Bawaan tujuh hari terakhir. Filter hari ini, kemarin, tujuh atau 30 hari terakhir, bulan berjalan atau lalu, rentang khusus dan peran. Validasi urutan tanggal dan peran tetap di server.
- USG-BR-001 — Online bila terhubung dan aktif dalam lima menit terakhir. Idle setelah lima hingga 15 menit. Offline setelah 15 menit atau seluruh koneksi putus melewati masa tenggang. Gunakan perangkat sah paling aktif per akun. Kehadiran online tidak mengubah absensi atau jam kerja.
- USG-FR-003 — Tampilkan nama, peran, perangkat, browser, OS, nama modul kini, aktivitas terakhir, login terakhir, durasi dan jumlah sesi aktif, metode akses serta IP hanya bila berwenang. Tanpa geolokasi IP, nama target atau pelanggan, dokumen privat maupun GPS.
- USG-BR-002 — Pilih satu sesi → validasi kelayakan dan perlindungan SA tunggal → alasan wajib → konfirmasi eksplisit → periksa ulang di server → cabut sesuai [PRF-BR-003](../23-profile-preferences/README.md) → audit hasil. Jangan sediakan logout massal, perubahan peran atau sandi. Jika sesi sudah berakhir jangan cabut sesi lain.

## Pengumpulan dan UI

Catat awal dan akhir sesi, navigasi modul, kunjungan, perangkat, browser, durasi aktif dan idle serta standalone. Jangan rekam ketikan, gerak mouse, isi input atau pencarian, laporan, informasi pelanggan, berkas, GPS mentah, polling internal, refresh otomatis maupun perubahan filter biasa. Gunakan [presence dan agregasi](../../architecture/OBSERVABILITY.md). Bersihkan sumber hanya setelah agregasi berhasil.

DataTable sesi dan Sheet detail, filter seluler Bottom Sheet. Skeleton per grafik, pesan kosong sesuai rentang, status usang serta retry ketika koneksi gagal. Kegagalan pengumpulan penting masuk MOD-25 dan peringatan Operator sesuai MOD-20. Jangan audit heartbeat. Retensi presence sementara dan periode histori mengikuti matriks bersama.

## Bukti dan gap

[usePageView](../../../frontend_v2/features/monitoring/usePageView.ts) mengirim telemetry melalui BFF. [MonitoringRepository](../../../backend/app/Repositories/MonitoringRepository.php) menghitung visitor unik berdasarkan last_seen lima menit dan menghitung sesi. Ini belum membuktikan presence multikoneksi, durasi idle atau pencabutan satu sesi oleh Operator. [Kontrak saat ini dan usulan](../../architecture/OBSERVABILITY.md) dipisahkan. Dependensi MOD-01, MOD-02, MOD-19–21, MOD-23 dan MOD-25.

## Penerimaan

- USG-TC-001 — Hubungkan dua perangkat satu akun. Uji batas 5 dan 15 menit serta putus singkat. Akun tidak berganda dan absensi tetap sama.
- USG-TC-002 — Tolak non-Operator, alasan kosong dan tindakan yang mengunci SA tunggal. Cabut tepat sesi pilihan, verifikasi audit serta akses perangkat lain. Simulasikan agregasi gagal, sumber jangan dibersihkan.

NEEDS_VERIFICATION untuk masa tenggang, ketepatan estimasi durasi dan kapasitas cache.

Ikuti [keamanan operasi](../../architecture/SECURITY.md), [retensi](../../shared/FILE_STORAGE.md), [UI teknis](../../DESIGN_SYSTEM.md), [penerima notifikasi](../20-notifications/README.md) dan [GAP-24](../../development/IMPLEMENTATION_GAPS.md).
