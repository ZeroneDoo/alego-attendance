# Arah produk

MOD-01–23 mengikuti [indeks](../README.md). Dahulukan rekap absensi dan laporan harian sebelum analitik. MOD-13–18 mengikuti DOC-02 dan pembaruan DOC-02.1. MOD-19–23 mengikuti DOC-03. MOD-24 dan seterusnya memuat arah lanjutan. MOD-11 tetap ON_HOLD.

| ID | Modul dan batas |
|---|---|
| MOD-13 | [Pelanggan](../modules/13-customer/README.md) |
| MOD-14 | [Target](../modules/14-target/README.md) |
| MOD-15 | [Tugas dan subtugas](../modules/15-task-subtask/README.md) |
| MOD-16 | [Aktivitas](../modules/16-activity/README.md) |
| MOD-17 | [Tindak lanjut](../modules/17-follow-up/README.md) |
| MOD-18 | [Analitik operasional CRM di dasbor](../modules/18-crm-analytics/README.md) |
| MOD-19 | [Dasbor](../modules/19-dashboard/README.md) |
| MOD-20 | [Notifikasi](../modules/20-notifications/README.md) |
| MOD-21 | [Audit Trail](../modules/21-audit-trail/README.md) |
| MOD-22 | [Rekap dan ekspor](../modules/22-recap-export/README.md) |
| MOD-23 | [Profil dan preferensi](../modules/23-profile-preferences/README.md) |
| MOD-24 | Perencanaan dan acara berbasis kalender. A kelola nama, deskripsi, tanggal atau rentang. SA pantau. E dan O tanpa akses. Agenda tidak otomatis mengubah hari kerja |
| MOD-25 | Pemantauan teknis khusus O meliputi Audit Trail, pemakaian aplikasi, log kesalahan dan kesehatan sistem |
| MOD-26 | Pencadangan oleh O. Retensi dan pengamanan penghapusan masih perlu dibahas |
| MOD-27 | Pengelolaan penyimpanan oleh O. Bersihkan foto per minggu, bulan atau rentang tanggal dengan mempertahankan transaksi absensi |

## UI-S4.2 · Rencana komponen responsif

Siapkan Select, Combobox, Multi-select, Date Picker, Action Menu, Toolbar dan filter bersama sesuai [pedoman resmi proyek](../DESIGN_SYSTEM.md). Pertahankan state dan mutasi yang sama ketika tampilan berubah. Editor bersama mengikuti pedoman yang sama. Belum dimulai.

## Arah analitik

Gantikan rencana halaman CRM Overview tersendiri pada 5.6B dengan ringkasan operasional MOD-18 di dasbor. Pertahankan backend 5.6A dan interaksi optimistis 5.5. Evaluasi produktivitas tetap ON_HOLD.

## DOC-03 · Dependensi implementasi

Lihat [prioritas teknis](../development/BACKLOG.md) dan [kesenjangan](../development/IMPLEMENTATION_GAPS.md). WebSocket menjadi jalur realtime utama dengan REST tetap otoritatif. Push per perangkat dan pemasangan PWA opsional. Tidak ada kewajiban Redis atau container PWA.
