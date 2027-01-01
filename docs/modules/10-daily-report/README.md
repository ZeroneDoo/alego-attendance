# MOD-10 · Laporan harian

APPROVED · PARTIAL · NOT_VERIFIED

Catat pekerjaan per tanggal masuk tanpa lampiran laporan atau kebutuhan AI.

## Target

- RPT-FR-001 — Satu laporan per E per tanggal kerja setelah masuk. Judul dan deskripsi wajib. Referensi Activity CRM opsional, aktivitas terpilih dapat mengisi deskripsi. A dapat membuka kembali akses pengiriman yang terlewat dengan alasan wajib, tenggat tambahan eksplisit dan jejak audit. A tidak boleh mengirim mewakili E.
- RPT-BR-001 — Pengiriman pertama setelah tenggat tetap diizinkan dalam periode absensi. Sesi tidak lengkap tidak menghapus kewajiban tanggal asal atau memperpanjang jendela pengiriman. Edit terkunci saat tenggat atau pulang, mana yang lebih dulu. Tanpa label terlambat. Simpan draf lokal otomatis per akun dan tanggal kerja, hapus setelah sukses atau logout, isolasi saat berganti akun.

## Alur dan akses

Menu laporan atau proses pulang → cek masuk → isi draf → kirim → lanjut pulang bila berasal dari sana. Ingatkan 30 menit sebelum tenggat tanpa duplikat dan beri tahu E untuk catatan baru.

| Aktor | Aksi dan cakupan |
|---|---|
| E | Kirim dan edit laporan sendiri, baca catatan saja |
| A dan SA | Pantau perusahaan, tambah catatan dan edit atau hapus catatan sendiri dengan audit perubahan, ekspor |
| A | Buka kembali pengiriman |
| O | Tanpa akses operasional |

## Data dan antarmuka

Editor sederhana mendukung tebal, miring, daftar bernomor dan berpoin. Ringkasan total karyawan, wajib, terkirim dan belum terkirim. Ekspor Excel serta PDF melalui modul rekap mendatang.

## Implementasi dan kontrak saat audit

DailyReportUseCase memakai kondisi open yang sama untuk can_submit dan can_edit serta menyediakan status deadline_reached. Rute catatan tersedia. [Rute Laravel](../../../backend/routes/api.php) · GET my/daily-reports/today, POST my/daily-reports, PUT my/daily-reports/{id}

Dependensi · MOD-05, MOD-06, MOD-07, MOD-09, Activity CRM. [Aturan bersama](../../shared/BUSINESS_RULES.md)

## Selisih dan keputusan terbuka

[GAP-10](../../development/IMPLEMENTATION_GAPS.md) · Pisahkan hak kirim dan edit, tambahkan pembukaan kembali, integrasi checkout dan verifikasi editor, draf serta notifikasi.

Apakah pembukaan kembali juga berlaku untuk sesi yang telah ditutup lewat koreksi?

## Penerimaan dan kasus batas

RPT-TC-001 menguji RPT-FR-001 dan RPT-BR-001. Kirim pertama sesudah tenggat saat absensi masih terbuka lalu tolak edit. Uji pulang lebih awal, pergantian akun tanpa bocor draf, pengingat tunggal, pembukaan tanpa alasan dan perubahan catatan milik orang lain harus ditolak.

Ikuti [perhitungan kewajiban DOC-03.1](../../shared/BUSINESS_RULES.md) untuk hari kerja, libur, izin dan nonaktif. Gunakan hasil yang sama pada dasbor, monitoring, pengingat serta rekap.
