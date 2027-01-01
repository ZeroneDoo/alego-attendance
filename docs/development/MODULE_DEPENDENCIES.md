# Urutan implementasi DOC-05B

[Relasi bisnis](../shared/MODULE_DEPENDENCIES.md) tetap berlaku. Graf keras lengkap ada di kolom Prasyarat [kartu fase](IMPLEMENTATION_PHASES.md). Setiap ID di sana menunjuk ke fase yang harus menyediakan kontrak dan bukti yang diperlukan sebelum konsumen aktif. Semua masukan wajib, tanda – berarti akar. Angka merupakan kelompok, bukan urutan waktu. Berikut potongan graf.

```mermaid
flowchart LR
  A[00A] --> B[00B] --> C[01A] --> D[01B] --> E[02A] --> F[03A]
  F --> G[02B] --> H[01C]
  F --> I[03B] --> H
  A --> J[04A] --> H
  H --> K[07A] --> L[07C] --> M[08B]
  H --> N[08A] --> M
  O[06B] --> N
  O --> P[07B] --> L
```

- Jalur kritis struktural terpanjang menuju kandidat lengkap, tanpa estimasi durasi, ialah 00A → 00B → 01A → 01B → 02A → 03A → 02B → 01C → 11A → 12A → 12B → 13C → 13D → 14A → 14B → 16A → 16B → 17C → 23A → 23B → 24A → 24B. Cabang 03B setara 02B. Jalur keselamatan absensi pada diagram mendapat prioritas operasional meski lebih pendek.
- Paralel setelah 00A, QA Safari dan isolasi restore. Setelah 03A, FK, pencabutan, antrean dan redaksi insiden. Sesudah 01C, koreksi, izin tugas dan kepemilikan pelanggan. Jangan menunggu dashboard untuk memperbaiki checkout. 02A hanya menyelaraskan kontrol lama, migrasi overlay mengikuti 04A.
- Putus siklus absensi melalui evaluasi kewajiban 06B, pencatatan 07C dan pengiriman 08A yang bertemu di 08B. Relasi laporan ke aktivitas menyusul di 13D. Hitungan akar 12B dipakai 13C tanpa ketergantungan balik. Agenda memasok dashboard dan event. 17A melindungi kanal sebelum 17B, lalu Push 18B. Ekspor 10C memakai worker 09A melalui 10B, 10A dan 09B, pengiriman hasil menyusul di 17C.
- Dependensi lunak berupa metrik 20B bagi tuning worker, filter audit 03C bagi investigasi CRM dan statistik 19B bagi QA perangkat. Pakai bukti lokal bila panel belum ada. Backup 00B mendahului penulisan berisiko. Arsip 22B perlu latihan 21B. Pembersihan permanen di luar fase sampai siklus penyimpanan dan kebijakan disetujui.
- [Keputusan terbuka](BACKLOG.md) membatasi cabang terkait. [DoD](DEFINITION_OF_DONE.md) mengatur kelayakan. Kandidat penuh menggabungkan seluruh ujung graf di 23A. Untuk perbaikan terbatas, catat subset yang dirilis beserta seluruh leluhurnya, ulangi gerbang QA dan rilis setara tanpa menandai kandidat penuh selesai.
