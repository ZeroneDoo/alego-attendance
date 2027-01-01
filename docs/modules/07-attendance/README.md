# MOD-07 · Absensi

APPROVED · PARTIAL · NOT_VERIFIED

Rekam kehadiran pribadi tanpa radius, pelacakan kontinu atau klasifikasi terlambat dan pulang awal.

## Target

- ATT-FR-001 — Satu masuk dan satu pulang per tanggal kerja. Gunakan kamera depan langsung tanpa galeri. Ambil GPS wajib hanya saat masuk dan pulang. Peringatkan akurasi rendah tetapi terima koordinat valid. Pertahankan presisi asli dan alamat Indonesia terstruktur dari geocoding balik dengan koordinat sebagai cadangan.
- ATT-BR-001 — Maksimal satu sesi absensi aktif per karyawan. Sesi aktif sudah masuk, belum pulang dan masih sebelum 04.00 WIB esok. Checkout hanya pada sesi aktif yang sah, memakai tanggal masuk dan laporan wajib. Lanjut otomatis setelah laporan berhasil. Batal pulang tetap menyimpan laporan. Sesi selesai memiliki waktu pulang sah. Tepat atau setelah batas, sesi sebelumnya yang belum ditutup menjadi tidak lengkap (B), tetap terlihat tanpa jam pulang rekaan dan tidak menghalangi masuk berikut yang memenuhi syarat. Kewajiban laporan asal tetap ada. Admin dapat mengoreksi sesuai MOD-08.

## Alur dan akses

```mermaid
flowchart TD
  A[Masuk] --> B{Laporan tersedia saat akan pulang?}
  B -->|Belum| C[Form laporan] -->|Tersimpan| D[Konfirmasi pulang]
  B -->|Ya| D
  D -->|Batal| E[Laporan tetap tersimpan]
  D -->|Dalam batas| F[Catat pulang pada tanggal masuk]
  D -->|Lewat batas| G[Koreksi Admin]
```

| Aktor | Aksi dan cakupan |
|---|---|
| E | Masuk, pulang, kalender bulanan dan riwayat sendiri |
| A | Kelola dan pantau matriks mingguan perusahaan |
| SA | Pantau perusahaan |
| O | Tanpa akses operasional |

## Data dan antarmuka

Simpan foto privat ber-watermark otomatis, [WebP untuk foto baru](../27-storage-management/README.md) dengan sasaran 100–300 KB, sisi panjang maksimal 1280 piksel. Wajah dan watermark terbaca. Header dan footer tetap, isi bergulir, pratinjau kamera, alamat menonjol, koordinat, akurasi, segarkan lokasi, ambil ulang dan konfirmasi terlihat.

## Implementasi dan kontrak saat audit

RecordAttendanceUseCase menyimpan foto dan meneruskan tanggal sekarang. AttendanceRepository::checkOut mengunci baris tanggal itu. Layanan frontend mengirim check-out. [Rute Laravel](../../../backend/routes/api.php) · POST attendances/check-in dan attendances/check-out, GET attendances/monitoring

Dependensi · MOD-03, MOD-05, MOD-06, MOD-08, MOD-09, MOD-10. [Aturan bersama](../../shared/BUSINESS_RULES.md)

## Selisih dan keputusan terbuka

[GAP-07](../../development/IMPLEMENTATION_GAPS.md) · Hubungkan laporan dan checkout lintas tanggal. Verifikasi kamera, ukuran, akurasi dan konflik sesi.

Keputusan DOC-05C berlaku independen dari sesi autentikasi. Periksa kembali sesi dan batas waktu saat simpan. Inventaris data lama yang memiliki beberapa catatan terbuka per karyawan, cocokkan tanggal, laporan dan koreksi. Pisahkan konflik ambigu untuk pemeriksaan berwenang, jangan memilih sembarang atau menimpa histori. Verifikasi jumlah dan relasi sebelum dan sesudah rekonsiliasi. Tiga kondisi bisnis tidak mewajibkan kolom baru.

## Penerimaan dan kasus batas

ATT-TC-001 menguji ATT-FR-001 dan ATT-BR-001. Uji 00.01 dan 03.59 WIB dengan tanggal asal. Tepat 04.00 dan sesudahnya tolak pulang sesi lama, tampilkan B tanpa jam, pertahankan laporan dan izinkan masuk baru yang sah. Uji formulir melewati batas, dua klik masuk bersamaan, GPS gagal, batal setelah laporan, koreksi Admin, dan data lama ganda tanpa menimpa histori.
