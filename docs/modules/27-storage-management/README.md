# MOD-27 · Storage Management

APPROVED · PARTIAL · NOT_VERIFIED

Bantu Operator menjaga kapasitas dan integritas melalui metadata teknis saja. Tanpa file explorer, pratinjau bebas foto, dokumen medis atau lampiran bisnis. Admin dan Super Admin hanya dapat meminta pemulihan foto dari detail absensi berizin. Employee tidak mengelola penyimpanan. Pemulihan tidak memperluas hak akses isi.

## Sasaran dan UI

- STO-FR-001 — Tab Ringkasan, Pengelolaan Berkas, Riwayat Pembersihan dan Pengaturan. Pisahkan kapasitas, pemakaian dan ruang tersedia VPS dari pemakaian Alego. Tampilkan estimasi ruang yang dapat dibebaskan, jumlah berkas Alego, distribusi kategori, tren pertumbuhan dan proyeksi habis kapasitas hanya bila data cukup. Jangan tampilkan aplikasi lain.
- STO-FR-002 — Kategori foto absensi, avatar karyawan, avatar akun, lampiran CRM, dokumen izin, aset perusahaan, ekspor, backup, log aplikasi, berkas sementara dan berkas tanpa referensi. Filter kategori, tahun, bulan, minggu, rentang khusus, status backup, status penyimpanan, ukuran dan referensi karyawan hanya bila diperlukan dan berizin. Kelompokkan periode bertingkat dan dukung pilihan jamak. Validasi rentang, ID dan kategori di server.
- STO-BR-001 — Status Active, Archiving, Archived, Restoring, Expired, Missing, Corrupted dan Failed. Archived hanya untuk arsip yang valid serta dapat dipulihkan. Pisahkan bukti hilang, rusak, kedaluwarsa dan sengaja diarsipkan. Jangan hapus transaksi akibat keadaan berkas.
- STO-FR-003 — Hanya foto absensi baru memakai WebP, sisi panjang maksimal 1280 piksel dengan rasio tetap, kualitas awal 75–80%, sasaran 100–300 KB tanpa jaminan ukuran. Pertahankan wajah dan watermark terbaca. Buang EXIF sensitif, simpan GPS terpisah sesuai MOD-07 dan jangan simpan unggahan kamera mentah permanen. Jangan kompres ulang bukti lama diam-diam. Uji Android dan iPhone sebelum peluncuran.

DataTable dengan Sheet detail metadata, Bottom Sheet untuk filter seluler, skeleton dan status kosong sesuai periode. Bedakan data usang atau galat dari nol, tampilkan retry dan progres aksesibel. Audit analisis sensitif, persetujuan, perubahan konfigurasi, arsip, pembersihan dan pemulihan beserta hasil. Teruskan anomali ke MOD-25 dan peringatan ke Operator.

## Pengarsipan

STO-BR-002 — Foto aktif tiga bulan. Arsip manual atau otomatis, otomatis nonaktif secara bawaan. Operator memilih periode memenuhi syarat. Dry-run menunjukkan jumlah dan ukuran kandidat, berkas layak serta terblokir. Wajib konfirmasi eksplisit sebelum proses latar. Periksa kembali cakupan eksternal terverifikasi per berkas sebelum melepas salinan lokal. Pertahankan identitas historis karyawan, tanggal, jam masuk dan pulang, durasi, alamat, koordinat berizin, status, histori koreksi serta status penyimpanan. Ikuti [siklus arsip](../../architecture/STORAGE.md).

## Pemulihan foto

STO-FR-004 — Dari detail absensi A atau SA memilih Minta Pemulihan Foto dan memberikan alasan wajib. Beri tahu Operator. Hasil dikirim ke pemohon. Akses hanya melalui jalur privat lama dengan otorisasi ulang.

```mermaid
stateDiagram-v2
 [*] --> Menunggu: Permintaan beralasan
 Menunggu --> Diproses: Operator menerima
 Menunggu --> Ditolak: Alasan penolakan wajib
 Diproses --> Berhasil: Integritas dan relasi terverifikasi
 Diproses --> Gagal: Verifikasi atau pemulihan gagal
```

Salinan lokal pulih aktif tujuh hari secara bawaan. Sesudahnya boleh dibersihkan hanya bila cakupan arsip eksternal tetap terverifikasi. Jangan mengirim foto dalam notifikasi.

## Bukti dan kontrak

[AttendancePhotoService](../../../backend/app/Services/AttendancePhotoService.php) menulis JPEG kualitas 90 pada disk lokal privat dan dapat membaca nama WebP serta jalur kompatibilitas lama. GET /api/attendances/{id}/photos/{kind} pada [rute](../../../backend/routes/api.php) bukan akses Operator. Belum ditemukan pengelolaan arsip terpadu. PROPOSED — BFF membaca agregat dan metadata berpaginasi serta menerima analisis periode, konfirmasi terikat hasil analisis, status pekerjaan, retry aman dan permintaan pemulihan per ID. Jangan menerima path bebas. Dependensi MOD-03, MOD-07–09, MOD-14–16 dan MOD-20–26.

## Penerimaan

- STO-TC-001 — Uji kamera Android dan iPhone, rasio, watermark, EXIF dan kegagalan simpan. Referensi tidak boleh menunjuk hasil gagal. Foto lama tidak berubah.
- STO-TC-002 — Putus unggah arsip, ulangi batch dan uji arsip rusak. Salinan lokal serta transaksi tetap ada hingga verifikasi. Tolak akses isi oleh Operator.
- STO-TC-003 — Pulihkan dengan alasan, tolak tanpa alasan penolakan, periksa notifikasi dan akses pemohon setelah hak dicabut. Hari ketujuh tanpa arsip valid tidak mengizinkan pembersihan.
- STO-TC-004 — Pulihkan target CRM dengan lampiran arsip. Bukti tetap terkait, tidak terduplikasi dan terlindungi sebagai bukti terakhir.

NEEDS_VERIFICATION untuk kapasitas, kualitas foto, akses provider dan aturan penghapusan permanen.

Ikuti [keamanan operasi](../../architecture/SECURITY.md), [retensi](../../shared/FILE_STORAGE.md), [UI teknis](../../DESIGN_SYSTEM.md), [penerima notifikasi](../20-notifications/README.md) dan [GAP-27](../../development/IMPLEMENTATION_GAPS.md).
