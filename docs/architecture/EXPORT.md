# Alur ekspor rekap

APPROVED · NOT_IMPLEMENTED · NOT_VERIFIED

Status bisnis mengacu pada layanan rekap bersama. Rincian rancangan teknis berikut berstatus PROPOSED.

[MOD-22](../modules/22-recap-export/README.md) memiliki aturan format, akses dan data. Gunakan BFF dan jalur use case serta repository Laravel yang sama untuk filter menu dan aksi kontekstual. Satu definisi filter dan kalkulasi untuk pratinjau dan keluaran. Abaikan paginasi tampilan ketika menghasilkan berkas.

```mermaid
flowchart TD
 A[Otorisasi dan validasi filter] --> B[Pratinjau server]
 B --> C{Ekspor besar?}
 C -->|Ya| D[Antre setelah commit]
 D --> E[Worker periksa hak dan proses bertahap]
 C -->|Tidak| F[Generator bersama]
 E --> F
 F -->|Sukses| G[Simpan privat dan audit pembuatan]
 G --> H[Riwayat dan notifikasi pemohon]
 H --> I[Periksa akses dan masa berlaku]
 I -->|Valid| J[Unduh dan audit]
 F -->|Gagal| K[Catat kegagalan dan bersihkan berkas parsial]
 K -->|Retry berizin| D
```

Batasi pekerjaan paralel menurut [kapasitas terukur](QUEUE_SCHEDULER.md). Ambang ukuran masih PROPOSED berdasarkan jumlah data, foto, memori dan waktu proses, tanpa angka tetap. Proses dalam bagian terurut stabil. Strategi konsistensi ketika data berubah antara pratinjau dan eksekusi perlu diputuskan. Cegah retry ganda memublikasikan dua hasil. Perlakukan teks pengguna sebagai teks, sanitasi HTML, bedakan nilai tanggal dari teks, pastikan nama lembar unik dan valid.

Tolak URL publik permanen. Periksa sesi, hak atas hasil dan [masa berlaku](../shared/FILE_STORAGE.md) saat unduh walaupun pembersihan terjadwal terlambat. Pertahankan riwayat aman tanpa menyimpan isi laporan dalam log. Batasi hasil dan riwayat pada pemohon yang masih berwenang sesuai [RCP-BR-004](../modules/22-recap-export/README.md).
