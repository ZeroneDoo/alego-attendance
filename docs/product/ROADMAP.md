# Arah produk

Urutan teknis lintas modul mengikuti [roadmap induk DOC-05B](../development/MASTER_ROADMAP.md). [Pemetaan UI](../development/MIGRATION_STRATEGY.md) mengaitkan tahapan desain dengan perubahan bisnis.

MOD-01–27 mengikuti [indeks](../README.md). Dahulukan rekap absensi dan laporan harian sebelum analitik. MOD-13–18 mengikuti DOC-02 dan pembaruan DOC-02.1. MOD-19–23 mengikuti DOC-03. DOC-03.1 memperbarui aturan lintas modul. MOD-24–27 mengikuti DOC-04. MOD-11 tetap ON_HOLD.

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
| MOD-24 | [Application Usage](../modules/24-application-usage/README.md) |
| MOD-25 | [Error Logs dan System Health](../modules/25-error-logs-system-health/README.md) |
| MOD-26 | [Backup & Recovery](../modules/26-backup-recovery/README.md) |
| MOD-27 | [Storage Management](../modules/27-storage-management/README.md) |

## UI-S4.2 · Rencana komponen responsif

Siapkan Select, Combobox, Multi-select, Date Picker, Action Menu, Toolbar dan filter bersama sesuai [pedoman resmi proyek](../DESIGN_SYSTEM.md). Pertahankan state dan mutasi yang sama ketika tampilan berubah. Editor bersama mengikuti pedoman yang sama. Belum dimulai.

## Arah analitik

Gantikan rencana halaman CRM Overview tersendiri pada 5.6B dengan ringkasan operasional MOD-18 di dasbor. Pertahankan backend 5.6A dan interaksi optimistis 5.5. Evaluasi produktivitas tetap ON_HOLD.

## DOC-03 · Dependensi implementasi

Lihat [prioritas teknis](../development/BACKLOG.md) dan [kesenjangan](../development/IMPLEMENTATION_GAPS.md). WebSocket menjadi jalur realtime utama dengan REST tetap otoritatif. Push per perangkat dan pemasangan PWA opsional. Tidak ada kewajiban Redis atau container PWA.

## Planning & Events

Penomoran DOC-04 memakai MOD-24 untuk Application Usage dan MOD-25 untuk Error Logs serta System Health. Agenda tetap dalam lingkup tanpa nomor modul baru. Perencanaan dan acara berbasis kalender. Admin mengelola nama, deskripsi, tanggal atau rentang. Super Admin memantau. Employee dan Operator tanpa akses. Agenda tidak otomatis mengubah hari kerja. Lihat MOD-19 dan MOD-20.
