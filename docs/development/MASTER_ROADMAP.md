# Roadmap induk DOC-05B

Dasar [audit statis](IMPLEMENTATION_AUDIT.md) pada 76d136a sebagai baseline dokumen, termasuk [arsitektur](ARCHITECTURE_AUDIT.md). Pada baseline DOC-05B seluruh 63 subfase NOT_STARTED. Lihat [posisi kerja](CURRENT_PHASE.md) dan [alur sesi](CODEX_WORKFLOW.md) untuk status berjalan. Mulai kelak dengan IMP-00A → IMP-00B → IMP-01A. Bukti isolasi dan kemampuan pulih mendahului perubahan identitas. IMP-04A dapat berjalan paralel setelah baseline. Tidak ada izin otomatis memulai pekerjaan atau rilis.

| Kelompok | Hasil | Subfase |
|---|---|---|
| IMP-00 | Baseline dan perlindungan | 00A, 00B |
| IMP-01 | Identitas dan karyawan | 01A, 01B, 01C, 01D |
| IMP-02 | Hak dan sesi | 02A, 02B |
| IMP-03 | Histori dan audit | 03A, 03B, 03C |
| IMP-04 | UI bersama dan Safari | 04A, 04B, 04C |
| IMP-05 | Pengaturan dan divisi | 05A, 05B |
| IMP-06 | Kalender kerja | 06A, 06B |
| IMP-07 | Absensi, koreksi dan izin | 07A, 07B, 07C |
| IMP-08 | Laporan dan checkout | 08A, 08B |
| IMP-09 | Antrean dan jadwal | 09A, 09B |
| IMP-10 | Rekap dan ekspor | 10A, 10B, 10C |
| IMP-11 | Pelanggan dan kategori | 11A, 11B, 11C, 11D |
| IMP-12 | Target | 12A, 12B, 12C |
| IMP-13 | Tugas dan aktivitas | 13A, 13B, 13C, 13D |
| IMP-14 | Tindak lanjut | 14A, 14B |
| IMP-15 | Planning and Events | 15A, 15B |
| IMP-16 | Analitik dan dashboard | 16A, 16B |
| IMP-17 | Kanal dan notifikasi | 17A, 17B, 17C |
| IMP-18 | Profil, perangkat dan PWA | 18A, 18B |
| IMP-19 | Penggunaan aplikasi | 19A, 19B |
| IMP-20 | Insiden dan kesehatan | 20A, 20B, 20C |
| IMP-21 | Backup dan pemulihan | 21A, 21B |
| IMP-22 | Penyimpanan | 22A, 22B |
| IMP-23 | Integrasi dan kinerja | 23A, 23B |
| IMP-24 | Kesiapan produksi | 24A, 24B |

## Cara memakai

Pilih berdasarkan [graf](MODULE_DEPENDENCIES.md), [15 risiko P0 dan jejak](PHASE_TRACEABILITY.md) serta [keputusan](BACKLOG.md). Baca [kartu](IMPLEMENTATION_PHASES.md) bersama [strategi migrasi](MIGRATION_STRATEGY.md), [validasi](TESTING_STRATEGY.md), [rilis](RELEASE_STRATEGY.md) dan [syarat selesai](DEFINITION_OF_DONE.md). Simpan bukti per fase mengikuti [checkpoint](DOC_05B_CHECKPOINT.md).

Dahulukan perlindungan privat di 02A sebelum UI penyimpanan, snapshot 03A sebelum perubahan sesi, proteksi cascade 03B sebelum arsip, 07A/08B sebelum ekspor dan 13A/13B sebelum perluasan CRM. Pisahkan otorisasi event dari aktivasi realtime. Siapkan worker sebelum ekspor. Refaktor Laravel dan Next.js bertahap tanpa menata ulang direktori. Pertahankan batas token server, BFF, isolasi TanStack Query, transaksi, histori, unggahan dan Kanban optimistis. MOD-11 ON_HOLD di luar eksekusi. Agenda disetujui terpisah dari MOD-24.
