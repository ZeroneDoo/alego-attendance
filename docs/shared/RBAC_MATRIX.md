# Hak target RBAC-FR-001

SA = super_admin, A = admin, E = employee, O = operator. Cakupan SA dan A seluruh perusahaan kecuali dinyatakan khusus. Tanda — berarti tanpa akses pada aksi tersebut.

| Objek atau aksi | SA | A | E | O |
|---|---|---|---|---|
| Akun Admin | Kelola | — | — | — |
| Akun Operator | Kelola | Kelola | — | — |
| Karyawan dan divisi | Kelola | Kelola | Foto sendiri | — |
| Identitas perusahaan | Kelola | — | — | — |
| Jadwal, kalender dan tenggat | Kelola | Kelola | — | — |
| Absensi | Pantau | Kelola | Pribadi | — |
| Koreksi | Pantau | Catat dan batalkan | Hubungi A | — |
| Izin | Pantau | Putuskan dan catat | Ajukan dan batalkan pending sendiri | — |
| Laporan | Pantau | Pantau dan buka kembali | Pribadi | — |
| Catatan laporan | Tulis, ubah/hapus milik sendiri | Sama dengan SA | Baca pada laporan sendiri | — |
| Rekap perusahaan dan ekspor absensi/laporan | Ya | Ya | — | — |
| Kategori pelanggan | Pantau | Kelola | Lihat dan pilih | — |
| Pelanggan | Pantau | Kelola dan alihkan pemilik | Baca direktori, buat dan kelola sebagai pemilik saat ini | — |
| Target | Pantau | Kelola, tunjuk pemilik E, tanpa menerima penugasan | Buat pribadi, terima dari A, pemilik undang E aktif ke target sendiri | — |
| Tugas dan subtugas | Pantau | Kelola tanpa menerima penugasan | Pemilik target dan anggota membuat. Pemilik target, pembuat berizin dan penerima mengedit tugas terkait. Penugasan hanya ke anggota aktif target | — |
| Aktivitas dan bukti | Pantau | Kelola sesuai izin, tanpa edit karya E. Hapus karya E dengan alasan dan jaga bukti terakhir | Buat sesuai konteks, edit karya sendiri selama berizin, unggah bukti | — |
| Alih pemilik pelanggan | — | Ya | — | — |
| Alih pemilik target dan atur capaian | — | Ya | Hanya pemilik aktif | — |
| Tautkan pelanggan berizin | — | Kelola | Anggota aktif | — |
| Lepas pelanggan | — | Ya | Pemilik target | — |
| Agenda | Pantau | Kelola | — | — |
| Dasbor | Operasional dan CRM | Operasional dan CRM dengan aksi | Pribadi dan penugasan berizin | Teknis |
| Profil, sesi dan preferensi | Sendiri | Sendiri | Sendiri | Sendiri, Google saja |
| Notifikasi | Akun dan manajemen berizin | Akun dan operasi berizin | Akun dan bisnis pribadi | Akun sendiri dan teknis |
| Ekspor audit tersanitasi | — | — | — | Ya, tanpa hak ubah atau hapus |
| Audit Trail, penggunaan, log kesalahan, kesehatan | — | — | — | Pantau teknis |
| Logout paksa terpilih | — | — | — | Satu sesi berizin dengan alasan, konfirmasi dan audit. Lindungi SA tunggal |
| Tangani galat dan maintenance | — | — | — | Catatan dan status, mode manual dan retry tunggal aman |
| Backup dan pemulihan teknis | — | — | — | Kelola, unduh terenkripsi setelah autentikasi ulang Google. Tanpa kunci atau restore database web |
| Arsip dan pembersihan | — | — | — | Metadata dan pekerjaan terotorisasi tanpa akses isi |
| Pemulihan foto arsip | Minta dengan alasan | Minta dengan alasan | — | Proses atau tolak beralasan tanpa melihat foto |
| Pulihkan master | Sesuai hak kelola | Sesuai hak kelola | — | — |
| Pulihkan pelanggan | — | Ya | Pemilik sah aktif berizin | — |
| Pulihkan target | — | Ya | Pemilik berizin | — |
| Pulihkan tugas atau subtugas | — | Ya | Pembuat berizin | — |
| Tindak lanjut | Pantau | Alihkan kepada E berwenang | Penanggung jawab berizin mencatat hasil | — |
| Analitik operasional | Perusahaan | Perusahaan | Pribadi dan penugasan berizin | — |

Setelah transfer, pembuat lama tidak memiliki hak restore dari status pembuat. Hanya Admin menangani pemilik nonaktif. Lihat [CUS-BR-005](../modules/13-customer/README.md). Keanggotaan lama tidak memberi akses tugas. Lihat [batas hak aktivitas](../modules/16-activity/README.md) dan [akses analitik aktual](../modules/18-crm-analytics/API.md).

Tetap empat peran. Tepat satu SA melalui bootstrap [MOD-01](../modules/01-authentication/README.md). SA dan A tidak memiliki kewajiban absensi atau laporan pribadi dan tidak menerima penugasan Employee. O tidak mengelola operasi bisnis. Lihat [penerima per kejadian](../modules/20-notifications/README.md), [audit pusat](../modules/21-audit-trail/README.md) dan [ekspor bisnis](../modules/22-recap-export/README.md).

Pengumuman maintenance berlaku bagi seluruh pengguna aktif yang terdampak tanpa memberikan hak operasi tambahan. Hanya Operator dapat mengaktifkan atau menonaktifkan mode ini.
