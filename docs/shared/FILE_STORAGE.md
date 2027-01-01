# Berkas

Foto absensi privat melalui BFF dan pemeriksaan kepemilikan Laravel. [Deployment](../../DEPLOYMENT.md) membedakan avatar publik dari foto privat. Jaga bukti koreksi sesuai retensi. Pengelolaan penyimpanan tidak membuka isi bisnis privat secara bebas dan pembersihan foto harus mempertahankan transaksi. Kebijakan awal mengikuti matriks DOC-04 di bawah.

## Retensi otomatis DOC-03

| Objek | Masa simpan | Batas |
|---|---|---|
| [Notifikasi](../modules/20-notifications/README.md) | 90 hari | Hapus pribadi tidak menghapus peristiwa sumber |
| Riwayat rekap pribadi | 30 hari | Hanya pemohon berwenang, masa berkas terpisah |
| [Audit pusat](../modules/21-audit-trail/README.md) | Dua tahun | Tanpa hapus manual, termasuk oleh Operator |
| [Berkas rekap](../modules/22-recap-export/README.md) | 24 jam | Akses privat kedaluwarsa terlepas dari waktu pembersihan fisik. Transaksi dan audit tetap mengikuti aturan sendiri |

PROPOSED — Hitung dari pencatatan pesan, waktu kejadian audit dan saat berkas siap. Jalankan pembersihan terjadwal yang aman diulang. Jangan terapkan batas berkas rekap pada riwayat pekerjaan, ekspor audit atau lampiran sumber tanpa keputusan tersendiri.

## Matriks retensi DOC-04

Kebijakan internal awal APPROVED kecuali usulan bertanda PROPOSED. Batas kelayakan memicu pemeriksaan, bukan izin menghapus bukti permanen. Verifikasi kebijakan perusahaan, kebutuhan pembuktian dan kepatuhan yang berlaku sebelum keputusan penghapusan permanen. Selama belum tervalidasi, larang penghapusan otomatis yang tidak dapat dipulihkan atas bukti terlindungi. Tidak ada klaim kepatuhan hukum.

| Pemilik | Data | Retensi dan kondisi |
|---|---|---|
| MOD-24 | Presence, kunjungan rinci, histori sesi | Sementara saja untuk presence, 30 hari kunjungan, 90 hari histori sesi |
| MOD-24 | Agregat harian dan bulanan | Masing-masing dua tahun. Bersihkan sumber analitik hanya setelah agregasi berhasil |
| MOD-25 | Kejadian galat dan stack trace tersanitasi | Masing-masing 30 hari |
| MOD-25 | Grup selesai, grup belum selesai, catatan penanganan | 90 hari setelah selesai, belum selesai dipertahankan dan ditinjau sampai selesai, catatan satu tahun |
| MOD-25 | Metrik menit, jam, hari | Tujuh hari, 30 hari, satu tahun. Audit tetap dua tahun |
| MOD-26 | Database enam jam dan snapshot berkas harian | Masing-masing 14 hari |
| MOD-26 | Snapshot mingguan dan bulanan | Empat minggu dan enam bulan |
| MOD-26 | Manual dan pra-deploy | Bawaan 30 hari dan 14 hari. Semua backup terlindungi dikecualikan dari rotasi otomatis |
| MOD-27 | Foto absensi | Aktif tiga bulan. Arsip eksternal dua tahun dari transaksi PROPOSED. Salinan pulih lokal tujuh hari secara bawaan, verifikasi ulang arsip sebelum dilepas |
| MOD-27 | Avatar karyawan dan akun | Selama dipakai. Avatar lama tidak terpakai maksimal tujuh hari setelah verifikasi |
| MOD-27 | Lampiran CRM | Aktif selama diperlukan. Layak setelah target diarsipkan enam bulan. Retensi eksternal dua tahun setelah pengarsipan PROPOSED, tunduk pada kebutuhan bukti |
| MOD-27 | Dokumen izin | Aktif enam bulan. Arsip dua tahun dari transaksi PROPOSED |
| MOD-27 | Aset perusahaan, unggahan sementara, orphan | Selama dipakai, 24 jam, karantina awal tujuh hari sebelum pemeriksaan ulang |

Ekspor mengikuti MOD-22 di atas. Log teknis mengikuti MOD-25, backup rutin MOD-26. Retensi khusus salinan konfigurasi masih NEEDS_CLARIFICATION. Terapkan [pemeriksaan arsip](../architecture/STORAGE.md) terpisah dari [rotasi dan pemulihan](../architecture/RECOVERY.md).
