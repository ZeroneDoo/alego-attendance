# Autentikasi saat ini

Implementasi saat audit menggunakan NextAuth, BFF dan Sanctum. [IdentityMode](../../backend/app/Services/IdentityMode.php) membedakan credentials, dual, google dan hybrid. Dalam hybrid, Super Admin memakai kredensial, tiga peran lain Google. Akun nonaktif ditolak. GoogleController memeriksa bukti dan nonce. Konfigurasi runtime tidak diperiksa. [User](../../backend/app/Models/User.php) masih memeriksa arsip relasi Employee untuk Admin. EmployeeFormModal menawarkan Admin kepada Super Admin. Bandingkan dengan [target](../modules/01-authentication/README.md).

## Batas DOC-03

Pisahkan [profil dan sesi pribadi](../modules/23-profile-preferences/README.md) dari [audit pusat](../modules/21-audit-trail/README.md). Pencabutan perangkat harus mencakup [kanal privat](REALTIME.md) dan [Push](PWA_PUSH.md). Integrasi lintas kanal merupakan target.

[NextAuth](../../frontend_v2/lib/auth.ts) memakai strategy jwt. [ApplicationSessions](../../backend/app/Services/ApplicationSessions.php) memiliki jalur penghapusan token kini dan semua token. Penghapusan token server saja belum membuktikan pencabutan JWT, koneksi dan cache pada seluruh perangkat. ApplicationSessions sudah memiliki resolve berbasis referensi sesi. PROPOSED — Gunakan ulang pemetaan tersebut untuk pencabutan per perangkat. BFF memeriksa validitasnya sebelum akses dan saat koneksi ulang. Ikuti [matriks sesi](../modules/23-profile-preferences/README.md).
