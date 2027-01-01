# DOC-05A · Audit implementasi Alego

1 Januari 2027. Pemeriksaan statis kode terlacak pada 6ee58bb dibanding spesifikasi di working tree termasuk DOC-04. Tidak ada pengujian aplikasi, akses database, inspeksi infrastruktur langsung atau perubahan implementasi. Baseline termasuk nama branch dan perubahan awal ada di [checkpoint](DOC_05A_CHECKPOINT.md).

## Cara menelusuri

1. Baca [matriks FR dan BR](IMPLEMENTATION_MATRIX.md). Istilah I IMPLEMENTED, P PARTIAL, M MISMATCH, N NOT_IMPLEMENTED, V NEEDS_VERIFICATION dan H ON_HOLD. Status bisnis APPROVED kecuali PERF-FR-001 ON_HOLD. Rancangan teknis PROPOSED dan pertanyaan NEEDS_CLARIFICATION tidak dihitung sebagai fitur wajib.
2. Cari ID pada [register gap](IMPLEMENTATION_GAPS.md) dan [peta TC serta tes](TEST_COVERAGE_MATRIX.md). Seluruh verifikasi eksekusi NOT_VERIFIED. Tidak ada klaim VERIFIED atau PARTIALLY_VERIFIED dari nama berkas.
3. Evaluasi [arsitektur dan dependensi](ARCHITECTURE_AUDIT.md), [migrasi UI dan Safari](UI_MIGRATION_AUDIT.md), [risiko data](DATA_COMPATIBILITY_AUDIT.md) dan [prasyarat terbuka](BACKLOG.md).

## Ringkasan per modul

| Modul | I | P | M | N | V | H | Titik perhatian |
|---|---:|---:|---:|---:|---:|---:|---|
| [MOD-01 · Autentikasi dan akun](../modules/01-authentication/README.md) | 0 | 1 | 1 | 0 | 0 | 0 | Identitas dan pengelolaan akun terpisah |
| [MOD-02 · Peran dan izin](../modules/02-roles-permissions/README.md) | 0 | 1 | 1 | 0 | 0 | 0 | Izin per objek di UI dan server |
| [MOD-03 · Karyawan](../modules/03-employee/README.md) | 0 | 2 | 0 | 0 | 0 | 0 | Masa kerja, foto dan histori akun |
| [MOD-04 · Divisi](../modules/04-division/README.md) | 0 | 1 | 1 | 0 | 0 | 0 | Transfer dan arsip divisi |
| [MOD-05 · Pengaturan perusahaan](../modules/05-company-settings/README.md) | 0 | 1 | 1 | 0 | 0 | 0 | Identitas perusahaan dan hak jadwal |
| [MOD-06 · Kalender kerja](../modules/06-work-calendar/README.md) | 0 | 0 | 2 | 0 | 0 | 0 | Kalender dan kewajiban efektif |
| [MOD-07 · Absensi](../modules/07-attendance/README.md) | 0 | 1 | 1 | 0 | 0 | 0 | Checkout tanggal asal dan laporan prasyarat |
| [MOD-08 · Koreksi absensi](../modules/08-attendance-correction/README.md) | 0 | 0 | 2 | 0 | 0 | 0 | Koreksi A beralasan dan histori privat |
| [MOD-09 · Izin dan persetujuan](../modules/09-leave-approval/README.md) | 0 | 1 | 1 | 0 | 0 | 0 | Pengajuan E dan keputusan A |
| [MOD-10 · Laporan harian](../modules/10-daily-report/README.md) | 0 | 1 | 1 | 0 | 0 | 0 | Kirim, edit dan buka ulang terpisah |
| [MOD-11 · Laporan kinerja](../modules/11-performance-report/README.md) | 0 | 0 | 0 | 0 | 0 | 1 | Tahan evaluasi dan peringkat |
| [MOD-12 · Kategori pelanggan](../modules/12-customer-category/README.md) | 0 | 0 | 2 | 0 | 0 | 0 | Transfer pelanggan saat arsip kategori |
| [MOD-13 · Pelanggan](../modules/13-customer/README.md) | 0 | 2 | 3 | 1 | 1 | 0 | PIC, duplikasi dan status relasi |
| [MOD-14 · Target](../modules/14-target/README.md) | 0 | 3 | 3 | 3 | 0 | 0 | Rasio akar dan angka capaian |
| [MOD-15 · Tugas dan subtugas](../modules/15-task-subtask/README.md) | 0 | 2 | 4 | 0 | 0 | 0 | Izin tugas, alternatif indikator dan bukti |
| [MOD-16 · Aktivitas](../modules/16-activity/README.md) | 0 | 2 | 2 | 0 | 1 | 0 | Penulis, tipe dan waktu aktivitas |
| [MOD-17 · Tindak lanjut](../modules/17-follow-up/README.md) | 0 | 2 | 1 | 2 | 0 | 0 | Jadwal berstatus serta hasil baru |
| [MOD-18 · Analitik operasional CRM](../modules/18-crm-analytics/README.md) | 1 | 4 | 0 | 0 | 0 | 0 | Filter dan ringkasan operasional |
| [MOD-19 · Dasbor](../modules/19-dashboard/README.md) | 0 | 4 | 1 | 0 | 0 | 0 | Panel per peran dan shortcut |
| [MOD-20 · Notifikasi](../modules/20-notifications/README.md) | 0 | 0 | 0 | 4 | 0 | 0 | Kotak masuk dan pengingat relevan |
| [MOD-21 · Audit Trail](../modules/21-audit-trail/README.md) | 0 | 4 | 2 | 0 | 0 | 0 | Audit terbatas dengan histori terjaga |
| [MOD-22 · Rekap dan ekspor](../modules/22-recap-export/README.md) | 0 | 1 | 0 | 6 | 0 | 0 | Generator dan hasil berizin |
| [MOD-23 · Profil dan preferensi](../modules/23-profile-preferences/README.md) | 0 | 4 | 2 | 1 | 0 | 0 | Profil dan perangkat mandiri |
| [MOD-24 · Application Usage](../modules/24-application-usage/README.md) | 0 | 3 | 1 | 1 | 0 | 0 | Presence dan statistik privat |
| [MOD-25 · Error Logs dan System Health](../modules/25-error-logs-system-health/README.md) | 0 | 4 | 0 | 3 | 1 | 0 | Error, health dan maintenance manual |
| [MOD-26 · Backup & Recovery](../modules/26-backup-recovery/README.md) | 0 | 0 | 0 | 4 | 2 | 0 | Backup terenkripsi dan restore teruji |
| [MOD-27 · Storage Management](../modules/27-storage-management/README.md) | 0 | 1 | 1 | 4 | 0 | 0 | Bukti, inventaris dan arsip terkendali |
| Total kebutuhan bernomor | 1 | 45 | 33 | 29 | 5 | 1 | 114 FR/BR |
| [Planning & Events](../product/ROADMAP.md) | 0 | 0 | 0 | 1 | 0 | 0 | GAP-EVT-01 di luar total |

| P0 kritis | P1 tinggi | P2 sedang | P3 peningkatan | Ditahan |
|---:|---:|---:|---:|---:|
| 15 | 51 | 43 | 4 | 1 |

Penyebut kedua rekap adalah 114 ID, termasuk satu ditahan. Ada 57 TC terpisah. Agenda merupakan satu kapabilitas APPROVED tambahan tanpa nomor, N dan P2. Admin mengelola nama, deskripsi dan tanggal tunggal atau rentang pada kalender. SA memantau, E dan O tidak mengakses. Agenda tidak mengubah hari kerja. Tidak ditemukan kontrak operasional atau halaman yang sesuai. Tidak ada MOD-24 kedua.

Setiap ID dihitung sekali. Kebutuhan gabungan tetap parsial bila hanya sebagian cocok, dan M bila ada konflik eksplisit. V dipakai bila bukti ambigu atau memerlukan observasi langsung. Status I untuk ANA-BR-002 terbatas pada penyaringan cakupan dan agregasi tanpa menggandakan tugas bersama, bukan kelengkapan dashboard. P0 pada temuan V berarti risiko bila diasumsikan aman. Jangan membaca distribusi sebagai persentase kesiapan produksi.

## Temuan yang memengaruhi keputusan

- Otorisasi harus konsisten pada server dan UI. Pembatasan Audit Trail sudah sesuai secara statis. Jalur tulis SA untuk koreksi, izin dan CRM bertentangan dengan pantau saja. Pengelolaan Operator, siklus sandi dan histori aktor belum selaras. Pembatasan sumber daya teknis tetap wajib.
- Checkout memilih tanggal kini dan belum mengharuskan laporan. Kewajiban libur masih optional pada perhitungan lama. Konflik harian memengaruhi monitoring, pengingat dan rekap. Pertahankan transaksi, keunikan, penguncian dan histori koreksi.
- Pertahankan Kanban, List, preferensi per akun dan target, input keyboard dan sentuhan, pemindahan optimistis, urutan, pembatalan, revisi, serta penyelesaian dengan aktivitas atomik. Jangan menggunakan progres anak sebagai skor target. Pertahankan analitik 5.6A tanpa tampilan ranking.
- Fondasi telemetry, foto privat dan scheduler sudah ada. Tidak ada bukti backup terkelola yang sudah lulus pemulihan. Jangan menganggap volume sebagai backup, rotasi sebagai arsip, atau hak teknis sebagai izin membaca isi bukti.

## Batas keputusan

Masih perlu keputusan bisnis untuk hak memulai restore pelanggan setelah transfer, PIC pertama, pelepasan pelanggan yang masih dirujuk, otoritas pengaturan bukti, sesi kerja bertumpuk, jam keterlambatan tindak lanjut tanpa waktu, prioritas dashboard, tenggat saat maintenance, pemegang kunci dan kebijakan penghapusan bukti. Keputusan DOC-03.1 tentang pemilik sah terakhir, legenda dan riwayat privat sudah berlaku. Penyedia libur, kapasitas VPS, Drive, Restic, batas worker dan RPO/RTO memerlukan verifikasi teknis tersendiri.
