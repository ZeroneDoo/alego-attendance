# Berkas

Foto absensi privat melalui BFF dan pemeriksaan kepemilikan Laravel. [Deployment](../../DEPLOYMENT.md) membedakan avatar publik dari foto privat. Jaga bukti koreksi sesuai retensi. Pengelolaan penyimpanan tidak membuka isi bisnis privat secara bebas dan pembersihan foto harus mempertahankan transaksi. Durasi retensi foto, bukti historis dan cadangan belum diputuskan.

## Retensi otomatis DOC-03

| Objek | Masa simpan | Batas |
|---|---|---|
| [Notifikasi](../modules/20-notifications/README.md) | 90 hari | Hapus pribadi tidak menghapus peristiwa sumber |
| [Audit pusat](../modules/21-audit-trail/README.md) | Dua tahun | Tanpa hapus manual, termasuk oleh Operator |
| [Berkas rekap](../modules/22-recap-export/README.md) | 24 jam | Akses privat kedaluwarsa terlepas dari waktu pembersihan fisik. Transaksi dan audit tetap mengikuti aturan sendiri |

PROPOSED — Hitung dari pencatatan pesan, waktu kejadian audit dan saat berkas siap. Jalankan pembersihan terjadwal yang aman diulang. Jangan terapkan batas berkas rekap pada riwayat pekerjaan, ekspor audit atau lampiran sumber tanpa keputusan tersendiri.
