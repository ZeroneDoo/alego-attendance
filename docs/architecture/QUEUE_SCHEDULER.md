# Antrean, penjadwalan dan kapasitas

APPROVED · PARTIAL · NOT_VERIFIED

Status bisnis mencakup pemrosesan ekspor besar secara asinkron dan pengingat terjadwal. Pilihan layanan, pengaturan worker dan peluncuran berikut berstatus PROPOSED.

[Compose](../../docker-compose.yml) menjalankan scheduler melalui schedule:work. [Jadwal Laravel](../../backend/routes/console.php) mencakup snapshot jadwal kerja, pembersihan percobaan Google dan token kedaluwarsa serta monitoring. [Konfigurasi queue](../../backend/config/queue.php) memiliki default database. Nilai runtime tidak diperiksa. Layanan Reverb dan worker khusus belum terlihat di Compose.

## Pembagian kerja yang diusulkan

- Scheduler menentukan pekerjaan jatuh tempo dalam WIB, menyeleksi pengingat dan menjadwalkan [retensi](../shared/FILE_STORAGE.md). Hindari proses tumpang tindih. Cek ulang status saat eksekusi.
- Laravel database queue menerima pekerjaan setelah commit berhasil. Gunakan kunci deduplikasi per penerima, sumber, jenis dan jadwal efektif. Percobaan ulang harus aman, terbatas dan terpantau. Pisahkan prioritas ekspor berat dari notifikasi agar kegagalan satu pekerjaan tidak memblokir yang lain.
- Tambahkan layanan Queue Worker dan Reverb berbagi image PHP bila kompatibel. Tidak perlu Redis untuk tahap awal. Nginx meneruskan WSS termasuk upgrade koneksi. Pertahankan jalur HTTP dan BFF yang ada. Rahasia hanya di server.

## Peluncuran bertahap pada VPS bersama

Ukur kondisi awal proses, thread, memori, CPU, koneksi MySQL, disk serta latensi HTTP. Mulai dengan worker berkonkurensi rendah dan ukur usia antrean, retry, beban basis data dan keterlambatan scheduler. Uji Reverb pada kelompok terbatas sambil memeriksa koneksi terbuka, deskriptor, laju reconnect dan tekanan memori. Aktifkan Push bertahap, pantau permintaan keluar dan langganan gagal. PWA memakai bandwidth aset dan penyimpanan browser tanpa proses khusus. Ekspor memerlukan pengawasan memori dan ruang sementara tersendiri.

Jika beban mengganggu aplikasi, hentikan perluasan, kurangi konkurensi atau nonaktifkan distribusi realtime sementara dengan REST tetap tersedia. Jangan buang pekerjaan tertunda. Tetapkan batas kapasitas setelah pengukuran. Tidak ada perubahan deployment pada DOC-03.
