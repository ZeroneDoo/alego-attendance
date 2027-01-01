# Migrasi bertahap

## Data produksi

Gunakan [audit data](DATA_COMPATIBILITY_AUDIT.md) dan risiko per ID di [matriks](IMPLEMENTATION_MATRIX.md). Pemilik perubahan adalah fase penulis pada [kartu](IMPLEMENTATION_PHASES.md). D menunjukkan area evaluasi, pembuatan migrasi hanya setelah memeriksa kekurangan skema nyata. Ambil risiko tertinggi dari ID dan jenis operasi.

| Risiko | Pemilik dan batas | Bukti sebelum beralih |
|---|---|---|
| Tinggi · identitas | 01A/B/C, 02B dan 03A memisahkan profil, sesi dan snapshot pelaku | Cocokkan ID dan subject, cek SA tunggal, akun nonaktif, reset global, cabut satu perangkat dan akses token lama. Jangan menghidupkan sesi dicabut saat rollback |
| Tinggi · referensi | 03B menginventaris seluruh FK termasuk cascade employee ke attendance. 05B–08B menjaga histori divisi, kalender, versi, izin, koreksi, laporan dan tanggal masuk | Uji pembatasan hapus sebelum mengganti FK. Periksa trigger MySQL yang melarang UPDATE/DELETE histori koreksi, hak DDL, indeks unik dan lock bersamaan. Jangan mematikan trigger untuk backfill |
| Tinggi · CRM | 11A–14B memisahkan pembuat, pemilik, anggota dan bukti | Cocokkan relasi aktif dan arsip, periksa target tanpa akar, revisi, alih serta bukti terakhir dengan transaksi paralel. Jangan menebak pemilik dari pembuat |
| Tinggi · artefak | 10B, 21A/B dan 22A/B menjaga hasil privat, salinan dan lokasi bukti | Uji pembaca JPEG lama bersama WebP baru maksimal 1280 dan mutu awal 75–80%, watermark dan EXIF sesuai spesifikasi. Verifikasi otorisasi, ukuran dan hash tiap objek per format, relasi, restore dan pembacaan ulang sebelum beralih |
| Sedang · tambahan mandiri | 09A, 15A, 17B, 19A dan 20A untuk status job, agenda, pesan, interval dan insiden | Uji data kosong, retry, indeks, akun terpisah, retensi dan biaya lock. Naikkan ke tinggi bila menyentuh histori sensitif |
| Rendah | 04A–C dan perubahan presentasi tanpa perubahan data | Uji baca lama, kesetaraan nilai dan fallback |

1. **Expand.** Setelah isolasi 00A dan bukti 00B, inventaris konsumen API, BFF, scheduler, worker dan versi lama. Latih pada MySQL 8 terisolasi dengan data sintetis representatif. Tambahkan struktur kompatibel, misalnya kolom nullable atau relasi paralel. Periksa dampak lock, volume, versi server, zona WIB dan collation. Uji aplikasi lama dan baru berdampingan. SQLite saja tidak cukup.
2. **Migrate.** Proses per rentang kunci stabil dengan batas batch, transaksi pendek, posisi lanjut, indikator gagal dan pengulangan aman. Rekonsiliasi perubahan selama penyalinan. Bandingkan hitungan sumber dan tujuan per status, null, orphan, duplikat, total, hash dan sampel lintas periode. Snapshot hanya dari bukti saat kejadian. Tandai informasi lama tak diketahui, termasuk jam dan aktor. Isolasi konflik untuk peninjauan. Berkas disalin dan diverifikasi sebelum mengganti referensi, jalur upload lama tetap tersedia.
3. **Contract.** Alihkan pembacaan bertahap setelah paritas. Catat konsumen lama yang telah dilepas termasuk job tertunda. Pisahkan penghentian struktur lama ke rencana produksi tersendiri setelah jendela rollback, backup baru, latihan restore dan persetujuan. Arsip memerlukan 21B dan 22B serta kebijakan retensi. Tidak ada otorisasi hapus permanen atau reset.

Jika ditemukan selisih, hentikan batch, simpan posisi dan aktifkan pembaca kompatibel. DDL MySQL dan data yang sudah ditransformasi tidak selalu bisa dibalik lewat rollback transaksi. Bila versi lama tak aman, batasi penulisan dan pilih perbaikan maju atau pemulihan terisolasi dengan rekonsiliasi transaksi sejak backup serta persetujuan sebelum berpindah.

## UI per modul

[Inventaris UI](UI_MIGRATION_AUDIT.md) dan [sistem desain](../DESIGN_SYSTEM.md) menjaga UI-S1 sampai UI-S4.1. Gunakan shadcn/ui resmi new-york dan Radix, token emerald, Lucide, Motion dengan reduced motion. Pertahankan adaptor, DataTable TanStack, Query per akun dan fallback native beralasan teknis atau aksesibilitas. Catat alasan dan skenario uji. Dilarang menimpa kustomisasi tanpa tinjauan.

- **UI-S4.2** · 04A mereproduksi pointer Safari pada FormDialog, Sheet dan dialog bertingkat. Periksa portal teratas, fokus kembali, header dan footer tetap, isi bergulir, keyboard seluler, sentuhan dan safe area. Perbaiki hanya kegagalan teramati. 04B menyatukan Popover, Command, DropdownMenu dan Calendar desktop dengan Bottom Sheet seluler, pencarian dan pilihan aktif. Tooltip punya jalur fokus dan sentuhan. Uji toolbar DataTable tanpa mengulang migrasi tabel. 04C menyediakan editor bagi 08A, 13C/D.
- **UI-S5** · 05A–06A, 07B/C, 08A/B dan 10A/C memakai kontrol bersama untuk pengaturan, absensi, riwayat koreksi, izin, laporan dan rekap. Pertahankan kalender khusus, kamera dan nilai tanggal WIB.
- **UI-S6** · 11B–D, 12A–C, 13C/D, 14A dan 16A menggunakan filter dan overlay CRM. Sheet kanan desktop, layar penuh Detail/Aktivitas seluler. Uji drag gagal, fokus dan revisi tanpa menggandakan logika bisnis.
- **UI-S7** · 03C, 16B, 19B dan 20A/B menangani audit dan monitoring. 23B melepas adaptor hanya dengan bukti tanpa pemakai serta regresi visual dan aksesibilitas. Semua migrasi menggunakan breadcrumb tunggal, status memuat, kosong, gagal, coba lagi dan indikator data lama yang konsisten. Validasi per [matriks QA](TESTING_STRATEGY.md).
