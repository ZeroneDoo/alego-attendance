# MOD-06 · Kalender kerja

APPROVED · PARTIAL · NOT_VERIFIED

Tentukan hari wajib seluruh karyawan. Agenda perusahaan tidak mengubah kalender secara otomatis.

## Target

- CAL-FR-001 — Senin–Jumat kerja, akhir pekan biasanya libur. Kelola libur manual dan hari kerja khusus global per tanggal atau rentang.
- CAL-BR-001 — Koreksi historis wajib beralasan, hitung ulang kewajiban tanpa mengubah transaksi. Boleh masuk pada libur sehingga wajib melapor. Izin penuh disetujui membebaskan absensi dan laporan.

## Alur dan akses

Tentukan hari reguler → terapkan pengecualian → evaluasi izin dan kehadiran → hitung kewajiban.

| Aktor | Aksi dan cakupan |
|---|---|
| SA dan A | Kelola kalender global |
| E | Mengikuti kalender |
| O | Tanpa pengelolaan |

## Data dan antarmuka

Pilih jenis, tanggal atau rentang dan alasan. Impor opsional hanya dari penyedia gratis tanpa kunci yang telah diverifikasi tersedia. Utamakan impor tahunan dengan tinjauan pengelola, pisahkan libur nasional dari cuti bersama, cegah duplikat. Input manual selalu tersedia dan absensi tidak bergantung pada API eksternal.

## Implementasi dan kontrak saat audit

WorkCalendar mengutamakan libur atas jadwal. CalendarRequest memvalidasi satu tanggal libur. Rute perubahan khusus SA. [Rute Laravel](../../../backend/routes/api.php) · GET/POST work-calendar/holidays, PATCH/DELETE work-calendar/holidays/{id}

Dependensi · MOD-03, MOD-05, MOD-07, MOD-09, MOD-10. [Aturan bersama](../../shared/BUSINESS_RULES.md)

## Selisih dan keputusan terbuka

[GAP-06](../../development/IMPLEMENTATION_GAPS.md) · Tambahkan akses A, rentang dan hari kerja khusus, pastikan kalkulasi ulang terlacak.

Aturan mana yang menang saat hari khusus bertabrakan dengan libur?

## Penerimaan dan kasus batas

CAL-TC-001 menguji CAL-FR-001 dan CAL-BR-001. Masuk pada Minggu mewajibkan laporan. Koreksi hari lalu tanpa alasan harus gagal. Ulangi impor yang sama tanpa menggandakan libur jika impor diterapkan.
