# MOD-12 · Kategori pelanggan

APPROVED · PARTIAL · NOT_VERIFIED

Kelompokkan pelanggan melalui tab Kategori di halaman Pelanggan. Tanpa menu master terpisah.

## Target

- CAT-FR-001 — Setiap pelanggan wajib memiliki satu kategori. Nama kategori wajib unik tanpa membedakan kapitalisasi, deskripsi opsional, warna preset, jumlah pelanggan terhitung dan status aktif atau arsip.
- CAT-BR-001 — Kategori arsip tidak dapat dipilih untuk pelanggan baru. Pindahkan semua pelanggan aktif ke kategori aktif lain sebelum arsip. Pertahankan pelanggan dan referensi historis. Audit perubahan dan dukung pemulihan.

## Alur dan akses

Pilih kategori → pilih pengganti aktif → pindahkan massal → arsip → pulihkan bila perlu.

| Aktor | Aksi dan cakupan |
|---|---|
| A | Buat, kelola dan pulihkan seluruh kategori |
| SA | Pantau |
| E | Lihat dan pilih tanpa membuat |
| O | Tanpa akses |

## Data dan antarmuka

Gunakan sekitar 8–12 warna aksesibel sesuai Alego. Jumlah pelanggan boleh membuka daftar terfilter.

## Implementasi dan kontrak saat audit

ManageCustomers memeriksa kategori arsip dan mencatat lifecycle. Rute menerima tulis SA dan A. Lifecycle mengubah archived_at. [Rute Laravel](../../../backend/routes/api.php) · GET/POST customer-categories, PUT customer-categories/{id}, POST customer-categories/{id}/archive atau restore

Dependensi · MOD-02, pelanggan CRM. [Aturan bersama](../../shared/BUSINESS_RULES.md)

## Selisih dan keputusan terbuka

[GAP-12](../../development/IMPLEMENTATION_GAPS.md) · Batasi perubahan ke A dan wajibkan transfer massal sebelum arsip, verifikasi palet dan histori.

Apakah hitungan mencakup pelanggan arsip?

## Penerimaan dan kasus batas

CAT-TC-001 menguji CAT-FR-001 dan CAT-BR-001. Tolak nama beda kapitalisasi saja, tujuan arsip dan pembuatan oleh E. Uji pelanggan baru saat transfer berlangsung, pastikan tidak tertinggal pada kategori arsip.
