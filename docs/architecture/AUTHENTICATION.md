# Autentikasi saat ini

Implementasi saat audit menggunakan NextAuth, BFF dan Sanctum. [IdentityMode](../../backend/app/Services/IdentityMode.php) membedakan credentials, dual, google dan hybrid. Dalam hybrid, Super Admin memakai kredensial, tiga peran lain Google. Akun nonaktif ditolak. GoogleController memeriksa bukti dan nonce. Konfigurasi runtime tidak diperiksa. [User](../../backend/app/Models/User.php) masih memeriksa arsip relasi Employee untuk Admin. EmployeeFormModal menawarkan Admin kepada Super Admin. Bandingkan dengan [target](../modules/01-authentication/README.md).

## Batas DOC-03

Pisahkan [profil dan sesi pribadi](../modules/23-profile-preferences/README.md) dari [audit pusat](../modules/21-audit-trail/README.md). Pencabutan perangkat harus mencakup [kanal privat](REALTIME.md) dan [Push](PWA_PUSH.md). Integrasi lintas kanal merupakan target.

[NextAuth](../../frontend_v2/lib/auth.ts) memakai strategy jwt. [ApplicationSessions](../../backend/app/Services/ApplicationSessions.php) memeriksa grant Sanctum melalui referensi privat per sesi. Logout menghapus grant kini. Pemilik dapat mencabut satu perangkat lain atau seluruh perangkat lain. Ganti sandi mandiri mempertahankan sesi yang terverifikasi. Reset administratif, deaktivasi, arsip dan perubahan peran tetap mencabut semua. JWT saja tidak memberikan akses API. BFF memverifikasi SID sebelum meneruskan permintaan. Saat offline, layout menutup tampilan akun dan klien BFF menahan permintaan serta hasil terlambat. Saat online, muat ulang dan ambil auth/me sebelum membuka data. Gangguan sementara tidak memerintahkan logout. Ikuti [matriks sesi](../modules/23-profile-preferences/README.md).

## Delta IMP-01A

Pemetaan lama di atas merupakan baseline. Login kredensial dan Google memerlukan satu kecocokan email setelah trim dan normalisasi huruf. Admin aktif tanpa Employee dapat masuk. Arsip Admin lama tetap menahan akses agar pemisahan tidak mengaktifkan ulang akun yang mungkin ditangguhkan. Periksa ID, status, subject dan histori sebelum keputusan pemulihan manual. Jangan membuat profil atau menghapus relasi untuk menuntaskan konflik. [Bukti](../PROGRESS.md#imp-01a-identity).
