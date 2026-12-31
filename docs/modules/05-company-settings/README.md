# MOD-05 · Pengaturan perusahaan

APPROVED · PARTIAL · NOT_VERIFIED

Satukan identitas dan jam operasional. Tanpa penalti, toleransi atau klasifikasi otomatis terlambat dan pulang awal.

## Target

- CFG-FR-001 — Gunakan ulang logo dan nama pada aplikasi dan ekspor. Jam global awal 09.00–16.00 WIB. Satu tenggat laporan terpisah dari jam kerja menjadi acuan pengiriman dan kunci edit.
- CFG-BR-001 — Berlakukan konfigurasi operasional berdasarkan tanggal efektif dan simpan riwayat. Paling awal besok merupakan rekomendasi. Tetap terima absensi di luar jam serta GPS valid berakurasi rendah dengan peringatan.

## Alur dan akses

Ubah konfigurasi → pilih tanggal berlaku → gunakan versi sesuai tanggal kerja.

| Aktor | Aksi dan cakupan |
|---|---|
| SA | Kelola identitas perusahaan |
| SA dan A | Atur jam dan tenggat global |
| E dan O | Tanpa hak ubah |

## Data dan antarmuka

Form identitas memuat logo, nama perusahaan, alamat, email dan telepon. Form operasional membedakan jam, tenggat dan tanggal efektif.

## Implementasi dan kontrak saat audit

PUT work-schedule dibatasi SA. DailyReportUseCase membaca tenggat melalui DailySchedule. [Rute Laravel](../../../backend/routes/api.php) · GET dan PUT work-schedule

Dependensi · MOD-02, MOD-06, MOD-07, MOD-10. [Aturan bersama](../../shared/BUSINESS_RULES.md)

## Selisih dan keputusan terbuka

[GAP-05](../../development/IMPLEMENTATION_GAPS.md) · Buka konfigurasi operasional untuk A, lengkapi identitas dan verifikasi versi historis.

Apakah ada batas wajib tanggal efektif?

## Penerimaan dan kasus batas

CFG-TC-001 menguji CFG-FR-001 dan CFG-BR-001. Jadwalkan perubahan besok. Periksa laporan kemarin tidak berubah dan absensi setelah jam kerja tetap dapat disimpan.
