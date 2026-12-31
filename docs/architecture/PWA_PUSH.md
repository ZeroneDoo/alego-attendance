# PWA opsional dan Web Push

APPROVED · NEEDS_VERIFICATION · NOT_VERIFIED

Browser yang didukung tetap menyediakan login, absensi, kamera, GPS, laporan, CRM dan notifikasi dalam aplikasi tanpa instalasi. Tidak ada absensi atau mutasi bisnis offline. Tidak perlu container PWA terpisah.

## Pengalaman instalasi

Web Application Manifest memuat identitas Alego, ikon aplikasi dan mode standalone. Deteksi dukungan instalasi, Service Worker, Push dan izin secara terpisah. Dari dropdown avatar atau profil pilih Instal aplikasi dan ikuti dialog browser jika tersedia. Pada iPhone atau iPad gunakan menu Bagikan lalu Tambahkan ke Layar Utama dan buka dari ikon. Untuk Web Push pada iOS/iPadOS 16.4+ gunakan aplikasi Layar Utama. Sembunyikan aksi instalasi saat standalone. Hindari prompt berulang. Bila tidak didukung jelaskan batas kemampuan dan lanjutkan lewat web.

Service Worker HTTPS hanya boleh menyimpan aset statis publik yang diizinkan dan halaman informasi offline. Versikan cache, buang versi lama saat aktivasi dan tawarkan pembaruan tanpa memutus formulir atau antrean aktif. Jangan cache respons bisnis terautentikasi, halaman privat, foto, lampiran, token atau data rahasia karyawan. Saat offline jelaskan perlunya koneksi tanpa mengantrekan mutasi.

## Push per perangkat

Aktifkan hanya setelah aksi dan persetujuan pengguna. Tampilkan status izin dan sediakan tes serta nonaktifkan di [profil](../modules/23-profile-preferences/README.md). Jika izin ditolak atau tidak didukung, pertahankan kotak masuk dan beri panduan pengaturan browser. Gunakan kredensial VAPID dengan kunci privat di server. Ikat subscription ke akun dan perangkat aktif, cabut saat logout, pencabutan sesi atau deaktivasi serta bersihkan subscription kedaluwarsa.

Kirim teks umum pada layar terkunci tanpa data karyawan, lokasi, isi laporan atau lampiran. Saat diklik, pulihkan sesi lalu periksa ulang hak tujuan melalui BFF. Jika akses hilang, jangan tampilkan isi. Cegah duplikasi lintas tab dan bunyi berulang dengan [aturan notifikasi](../modules/20-notifications/README.md). Format subscription dan mekanisme aktivasi versi adalah PROPOSED.
