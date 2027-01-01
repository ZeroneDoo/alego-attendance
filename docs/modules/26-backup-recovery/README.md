# MOD-26 · Backup & Recovery

APPROVED · NOT_IMPLEMENTED · NOT_VERIFIED

Jaga pemulihan layanan dan bukti melalui salinan teruji. Hanya Operator berwenang mengelola backup. SA, Admin dan Employee tidak mengakses repositori. Larang penelusuran berkas bebas, tampilan kredensial, akses isi bisnis melalui backup dan restore database produksi dari web.

## Kebijakan target

- BKP-FR-001 — Tujuan lokal VPS dan Google Drive terpisah. Database Backup mencakup data bisnis, skema, indeks, foreign key, trigger yang diperlukan, tabel operasional dan audit relevan. File Backup mencakup bukti absensi, avatar, lampiran CRM, dokumen izin, aset perusahaan dan berkas bisnis permanen lain. Full Backup menggabungkan data dan berkas konsisten. Configuration Backup menyimpan konfigurasi yang dibutuhkan pemulihan. Rahasia terpisah dan terenkripsi dengan prosedur pemulihan independen. Source code tetap di Git.
- BKP-BR-001 — Kecualikan berkas sementara, cache, ekspor kedaluwarsa, log teknis mentah dan salinan backup rekursif. Batasi hak proses. Enkripsi sebelum unggah remote, direktori tidak publik. Rotasi backup tidak boleh menghapus satu-satunya arsip bukti sah.
- BKP-FR-002 — Database penuh terkompresi dan terenkripsi tiap enam jam pada 00.00, 06.00, 12.00 dan 18.00 WIB sebagai jadwal awal. Snapshot berkas harian terdeduplikasi, waktu 02.30 WIB PROPOSED. Simpan snapshot mingguan dan bulanan, Full Backup manual, konfigurasi setelah perubahan relevan serta backup pra-deploy. Hindari pekerjaan berat tumpang tindih. Kapasitas dan pengecualian backup terlindungi mengikuti matriks retensi.
- BKP-BR-002 — Unduhan Operator memerlukan autentikasi ulang Google, pemeriksaan izin, tautan singkat dan hasil terenkripsi. Akses Drive terpisah dari login. Kunci pemulihan tidak ikut unduhan. Audit pembuatan, proteksi, perubahan jadwal atau tujuan, verifikasi, kegagalan, unduhan, rotasi dan pemulihan. Peringatkan Operator atas kegagalan, hasil parsial, verifikasi gagal dan kapasitas rendah.

## Alur dan UI

Tab Ringkasan, Riwayat Backup dan Pengaturan. Ringkasan menampilkan backup terakhir dan berikut, jumlah, ukuran repositori, keberhasilan, kegagalan dan status perlindungan. Form manual memilih jenis, tujuan, nama dan catatan opsional serta Switch perlindungan. Tampilkan kapasitas dan estimasi bila tersedia. Validasi tujuan, akses, ruang lokal dan remote, konflik pekerjaan dan proteksi sebelum konfirmasi.

```mermaid
flowchart LR
 A[Pending] --> B[Processing] --> C[Verifying]
 C -->|Lokal saja valid| D[Completed]
 C -->|Remote dipilih| E[Uploading]
 E -->|Semua tujuan terverifikasi| D
 E -->|Sebagian valid| F[Partial]
 C -->|Tidak valid| G[Failed]
 B -->|Dibatalkan aman| H[Cancelled]
 D -->|Rotasi sah| I[Expired]
```

Proses di latar. Tampilkan tahap dan jumlah aktual per tujuan tanpa persentase rekaan. Sinkronisasi remote sebagian tidak boleh Completed. Bersihkan staging sesudah verifikasi atau kegagalan aman. Retry hanya tahapan yang belum berhasil setelah verifikasi ulang. Riwayat DataTable, Sheet responsif, skeleton, kosong bila belum ada backup, status tak diketahui dan retry bila sumber gagal.

## Verifikasi dan pemulihan

- BKP-FR-003 — Level 1 setiap backup memeriksa keberadaan, ukuran dan integritas. Level 2 setiap minggu memeriksa keterbacaan dan dekripsi arsip. Level 3 simulasi restore bulanan terisolasi tanpa pengaruh produksi atau notifikasi nyata.
- BKP-FR-004 — Pemulihan berkas individual atau per periode perlu alasan, izin, kapasitas, pemeriksaan integritas, preservasi relasi dan audit. Ikuti [runbook pemulihan](../../architecture/RECOVERY.md) untuk database, berkas dan bencana. Permintaan foto arsip mengikuti [MOD-27](../27-storage-management/README.md).

## Implementasi dan penerimaan

[Deployment](../../../DEPLOYMENT.md) mendokumentasikan salinan manual. Tidak ditemukan kontrak backup terkelola di [rute](../../../backend/routes/api.php) atau layanan khusus di [Compose](../../../docker-compose.yml). NOT_IMPLEMENTED merujuk pengelolaan terintegrasi. Dependensi MOD-20, MOD-21, MOD-23, MOD-25 dan MOD-27.

- BKP-TC-001 — Simulasikan lokal valid tetapi kuota Drive penuh, pastikan Partial, satu peringatan dan retry tidak menggandakan salinan. Tolak rotasi backup terlindungi.
- BKP-TC-002 — Tolak unduhan tanpa autentikasi ulang dan restore produksi lewat UI. Dalam simulasi terisolasi verifikasi dekripsi, relasi berkas, sesi tercabut tetap ditolak dan tidak ada kiriman keluar.

NEEDS_VERIFICATION untuk kompatibilitas provider, alat deduplikasi, kapasitas, jadwal serta sasaran pemulihan.

Ikuti [keamanan operasi](../../architecture/SECURITY.md), [retensi](../../shared/FILE_STORAGE.md), [UI teknis](../../DESIGN_SYSTEM.md), [penerima notifikasi](../20-notifications/README.md) dan [GAP-26](../../development/IMPLEMENTATION_GAPS.md).
