# MOD-22 · Rekap dan ekspor

APPROVED · NOT_IMPLEMENTED · NOT_VERIFIED

Sediakan laporan operasional konsisten dari menu Rekap Laporan dan tombol kontekstual Absensi serta Laporan Harian. Hanya Super Admin dan Admin dapat melihat, membuat dan mengunduh. Employee dan Operator tidak berhak. Ekspor audit Operator diatur [terpisah](../21-audit-trail/README.md). Tanpa tanda tangan digital atau evaluasi karyawan.

## Kebutuhan target

- RCP-FR-001 — Detail absensi, detail laporan harian, gabungan keduanya atau rekap karyawan. Pilih tanggal, minggu, bulan atau rentang khusus maksimal satu tahun, divisi dan satu atau banyak karyawan. Sertakan konteks historis karyawan aktif, nonaktif dan arsip. Validasi rentang berurutan, batas periode, identitas dan akses di server.
- RCP-BR-001 — Gunakan tanggal kerja dan waktu efektif setelah koreksi, tanpa badge terlambat, manual atau dikoreksi. Kecualikan transaksi batal dari total. Terapkan riwayat divisi, tanggal bergabung, tanggal efektif arsip, kalender serta izin. Keluarkan hari tidak wajib dari perhitungan kewajiban. Tampilkan libur secara bawaan, boleh sembunyikan libur kosong tanpa menghilangkan kehadiran nyata. Masuk saat libur mewajibkan laporan. Pulang lintas malam sebelum 04.00 WIB esok mengikuti tanggal masuk. Jangan mengisi durasi jika belum pulang.
- RCP-FR-002 — Excel berisi lembar ringkasan, semua karyawan, lembar individual dan matriks bulanan dengan simbol H/I/S/C/A/L/B sesuai definisi absensi. Gunakan sel tanggal dan waktu asli, durasi lebih dari 24 jam tanpa kembali ke nol, teks aman dari formula dan isi laporan terbaca tanpa HTML mentah.
- RCP-FR-003 — PDF A4 potret atau lanskap sesuai jenis, logo dan identitas perusahaan, periode, pembuat, waktu pembuatan WIB, nomor halaman, halaman baru untuk tiap karyawan dan laporan harian naratif. Area tanda tangan opsional. Foto absensi PDF dan catatan Admin opsional, keduanya nonaktif secara bawaan. Opsi alamat dan koordinat GPS terpisah. Periksa izin berkas privat.
- RCP-BR-002 — Pratinjau memakai paginasi server. Ekspor mencakup seluruh hasil filter yang sama, bukan hanya halaman terlihat. Gunakan satu [layanan ekspor](../../architecture/EXPORT.md) untuk seluruh pintu masuk.

## Alur dan UI

Pilih jenis dan filter → tinjau data → pilih opsi dan format → proses → unduh berizin. DataTable desktop, panel filter seluler, ringkasan filter aktif, skeleton, pesan kosong dan retry tanpa kehilangan pilihan. Untuk hasil besar tampilkan status proses, riwayat, pemberitahuan selesai, kegagalan, coba ulang dan status kedaluwarsa. Audit pembuatan dan unduhan. Berkas privat kedaluwarsa setelah 24 jam.

## Kondisi saat audit dan kontrak

GET /api/attendances dan GET /api/daily-reports tersedia untuk A dan SA. Tidak ditemukan rute ekspor rekap terpadu pada routes/api.php. Status NOT_IMPLEMENTED merujuk layanan terpadu.

PROPOSED — Kriteria yang sama untuk pratinjau berpaginasi dan pembuatan tanpa pembatas halaman. BFF membawa jenis, periode, pilihan karyawan, divisi, format serta opsi. Respons proses besar memerlukan identitas pekerjaan, status, waktu kedaluwarsa bila siap dan akses unduh terotorisasi. Riwayat dan retry memeriksa hak ulang. Belum ada path baru yang disepakati.

## Penerimaan dan regresi

- RCP-TC-001 — Uji empat peran, filter lebih dari satu tahun, karyawan berganti divisi, sebelum bergabung, sesudah arsip, izin dan hari libur dengan atau tanpa transaksi. Cocokkan semua halaman dengan total ekspor.
- RCP-TC-002 — Uji durasi gabungan >24 jam, pulang setelah tengah malam, pulang kosong, teks berawalan formula, foto nonaktif dan laporan kaya format. Opsi alamat tidak otomatis menampilkan GPS.
- RCP-TC-003 — Uji worker gagal, coba ulang, notifikasi tunggal, akses dicabut sebelum unduhan dan berkas melewati 24 jam.

Dependensi MOD-02–10, MOD-20 dan MOD-21. Gunakan [kewajiban bersama](../../shared/BUSINESS_RULES.md).

## DOC-03.1 · APPROVED

RCP-BR-003 — Sertakan legenda di ekspor terkait. H = Hadir, I = Izin, S = Sakit, C = Cuti, A = Tidak hadir tanpa keterangan, L = Libur, B = Belum check-out (termasuk sesi tidak lengkap mulai batas 04.00 WIB esok), — = Tidak berlaku atau tanggal mendatang. Gunakan — sebelum bergabung, sejak nonaktif efektif dan untuk tanggal mendatang. Kehadiran nyata pada libur memakai H atau B. Hanya tetapkan A sesudah periode absensi ditutup. Pertahankan tampilan menunggu untuk hari berjalan tanpa check-in. Jangan tambah simbol terlambat atau label manual dan koreksi.

RCP-BR-004 — Admin dan Super Admin hanya boleh mengakses riwayat serta berkas permintaan sendiri. Periksa lagi izin kini ketika mengunduh. Operator hanya melihat metadata audit teknis berizin. [Retensi](../../shared/FILE_STORAGE.md) membedakan berkas, riwayat dan audit. Saat kapasitas kritis, tunda ekspor besar nonesensial sesuai [MOD-27](../27-storage-management/README.md). Hasil kedaluwarsa boleh menyediakan Buat Ulang memakai data dan izin terbaru.

RCP-TC-004 — Coba unduh hasil Admin lain sebagai SA dan tolak. Uji hasil kedaluwarsa dengan riwayat masih ada. Cocokkan legenda untuk tanggal mendatang, libur dengan sesi terbuka dan periode belum ditutup.

Lihat [GAP-22](../../development/IMPLEMENTATION_GAPS.md) dan [rute Laravel saat audit](../../../backend/routes/api.php).
