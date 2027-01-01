# Siklus bukti dan kapasitas

APPROVED untuk [aturan penyimpanan](../modules/27-storage-management/README.md). Rancangan teknis PROPOSED · NEEDS_VERIFICATION · NOT_VERIFIED.

## Pisahkan transaksi, arsip dan backup

[Backup](RECOVERY.md) memulihkan sistem pada titik waktu. Arsip menyimpan bukti yang tetap dirujuk transaksi sesuai [retensi](../shared/FILE_STORAGE.md). Rotasi backup tidak menghapus satu-satunya arsip sah. Pisahkan inventaris, hak, verifikasi dan jadwal. Usulan namespace remote terenkripsi untuk bukti sensitif dan backup sebelum transfer:

- Alego/Backups/Database, Alego/Backups/Files, Alego/Backups/Full
- Alego/Archives/Attendance, Alego/Archives/CRM, Alego/Archives/LeaveDocuments

```mermaid
flowchart TD
 A[Seleksi dan dry-run] --> B{Konfirmasi dan masih layak?}
 B -->|Tidak| C[Blokir dan catat alasan]
 B -->|Ya| D[Kunci objek dan salin terenkripsi]
 D --> E{Arsip eksternal utuh dan dapat dipulihkan?}
 E -->|Tidak| F[Jaga lokal dan laporkan]
 E -->|Ya| G[Catat relasi dan status arsip]
 G --> H{Cakupan tetap sah dan tidak ada konflik?}
 H -->|Ya| I[Lepas salinan lokal yang layak]
 H -->|Tidak| F
```

Saat unggah baru gunakan staging, periksa format dan integritas, lalu cocokkan penyimpanan privat dengan transaksi referensi. Bila commit gagal bersihkan hanya objek baru yang dipastikan tidak dirujuk. Pisahkan penghapusan lokal dari commit perubahan metadata. Gunakan batch terbatas, checkpoint, hasil per berkas dan kunci operasi idempoten. Sesudah interupsi cocokkan ulang status aktual sebelum melanjutkan. Jangan ganda menyalin, menghapus atau memulihkan objek yang sedang diproses.

## CRM, integritas dan pembersihan

Hanya target arsip yang dapat membuat lampiran CRM layak diarsipkan setelah enam bulan. Pertahankan hubungan aktivitas, histori dan syarat bukti terakhir. Saat target dipulihkan, hentikan proses arsip yang belum selesai dan periksa lagi cakupan. Tampilkan status arsip pada referensi yang masih valid. PROPOSED — Pulihkan sesuai kebutuhan melalui permintaan berizin dan verifikasi sebelum membuka akses privat. Jangan menandai bukti hilang hanya karena tidak lokal atau meminta unggahan ulang. Hak pemohon pemulihan CRM masih NEEDS_CLARIFICATION.

Deteksi berkas hilang, rusak, tidak dirujuk, pemulihan gagal dan cakupan eksternal tidak lengkap. Catat anomali tersanitasi di Error Logs dan beri tahu Operator. Jangan hapus transaksi atau menganggap bukti yang bermasalah telah aman. Untuk berkas tanpa referensi, telusuri seluruh relasi database termasuk histori, Sampah dan pekerjaan tertunda. Lindungi unggahan baru atau berlangsung. Karantina sesuai matriks lalu validasi ulang. Tinjau manual setiap bukti absensi, dokumen izin dan lampiran bisnis.

Pembersihan otomatis terkendali hanya untuk ekspor dan unggahan sementara kedaluwarsa, avatar lama yang terbukti tidak digunakan, cache dan log teknis kedaluwarsa serta backup rutin layak tanpa proteksi. Jangan bersihkan data yang sedang dibaca atau diproses. Bukti bisnis membutuhkan pemeriksaan terpisah.

## Tekanan kapasitas

Peringatan 75%, kritis 90% dan darurat 95%. Saat kritis atau lebih tinggi, tunda ekspor besar nonesensial, hindari duplikasi backup lokal tak perlu, bersihkan data sementara kedaluwarsa yang layak, beri tahu Operator dan prioritaskan operasi bisnis penting. Jika penyimpanan tidak aman, laporkan gagal tanpa memalsukan sukses. Tekanan ruang tidak mengizinkan penghapusan bukti terlindungi.

Gunakan [interval monitoring](OBSERVABILITY.md) dengan cache bersama. Agregasikan pertumbuhan harian, periksa orphan dan integritas bertahap mingguan, bersihkan data sementara harian dan ekspor kedaluwarsa berkala. Batasi beban melalui [antrean](QUEUE_SCHEDULER.md).
