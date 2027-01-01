# Dependensi

Lihat [graf implementasi DOC-05B](../development/MODULE_DEPENDENCIES.md) untuk urutan kerja dan pemisahan dependensi timbal balik.

Panah menunjukkan masukan ke proses berikutnya. Nomor mengikuti [indeks](../README.md). Hubungan balik laporan dan absensi adalah syarat checkout normal.

```mermaid
flowchart LR
  Auth[01 Akun] --> Role[02 Hak]
  Role --> Emp[03 Karyawan]
  Div[04 Divisi] --> Emp
  Config[05 Pengaturan] --> Cal[06 Kalender]
  Cal --> Leave[09 Izin]
  Emp --> Att[07 Absensi]
  Leave --> Att
  Cal --> Att
  Cor[08 Koreksi] --> Att
  Att -->|Masuk| Report[10 Laporan]
  Report -->|Syarat pulang| Att
  Config --> Report
  Role --> Cat[12 Kategori]
  Cat --> Customer[Pelanggan]
```

MOD-11 ditahan dan tidak menjadi prasyarat.

## Aliran CRM DOC-02

```mermaid
flowchart LR
  E[03 Karyawan] -->|Pemilik dan anggota aktif| T[14 Target]
  C[12 Kategori] --> P[13 Pelanggan]
  P -->|Nol atau lebih| T
  T --> K[15 Tugas dan subtugas]
  P --> A[16 Aktivitas]
  T --> A
  K --> A
  A -->|Bukti| K
  A -->|Referensi opsional| R[10 Laporan]
  A --> F[17 Tindak lanjut]
  F -->|Hasil baru| A
  K --> D[18 Analitik]
  F --> D
  A --> D
  T --> D
  P --> D
  D --> H[19 Dasbor]
  K --> N[20 Notifikasi]
  F --> N
```

MOD-02 membatasi seluruh jalur. MOD-03 memengaruhi pemilik pelanggan, penerima tugas dan penanggung jawab tindak lanjut. MOD-19 dan MOD-20 mengikuti [indeks](../README.md).

## Konsumen DOC-03

| Modul | Sumber dan batas |
|---|---|
| 19 Dasbor | 05–10 operasional, 13–18 CRM, agenda untuk A dan SA, 21 dan 24–27 teknis khusus O |
| 20 Notifikasi | 01 akun, 05–10 kewajiban, 14–17 CRM, 22 hasil ekspor bagi pemohon, agenda perusahaan dan 24–27 teknis. Preferensi perangkat dari 23 |
| 21 Audit | Kejadian penting seluruh modul. Pembacaan khusus O tanpa membuka data sumber |
| 22 Rekap | 03–06 konteks historis, 07–10 transaksi, 20 pemberitahuan pemohon dan 21 audit |
| 23 Profil | 01–03 identitas, 20 Push dan 21 pencatatan perubahan. Login pribadi terpisah |

[Realtime](../architecture/REALTIME.md) menyampaikan sinyal, sedangkan [queue dan scheduler](../architecture/QUEUE_SCHEDULER.md) menangani proses latar. Planning & Events tetap [cakupan bisnis](../product/ROADMAP.md) tanpa memakai nomor MOD-24.

## Operasi DOC-04

- MOD-24 menerima status sesi MOD-01 dan MOD-23 serta memasok ringkasan teknis MOD-19. Tidak mengubah MOD-07 atau MOD-10.
- MOD-25 menerima sinyal kesehatan MOD-24, MOD-26 dan MOD-27. Maintenance menjaga transaksi MOD-07 dan MOD-10.
- MOD-26 memakai status kapasitas MOD-27 dan pemantauan MOD-25. Pemulihan wajib menghormati pencabutan MOD-23.
- MOD-27 memeriksa relasi MOD-03, MOD-07–09, MOD-14–16, MOD-22 dan MOD-23. Arsip independen dari rotasi MOD-26.
- Semua operasi menggunakan MOD-02 untuk otorisasi, MOD-20 untuk pemberitahuan relevan dan MOD-21 untuk kejadian penting.
