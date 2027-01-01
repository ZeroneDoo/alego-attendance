# Pemulihan dan integrasi penyimpanan

APPROVED untuk cakupan [MOD-26](../modules/26-backup-recovery/README.md). Rancangan berikut PROPOSED · NOT_IMPLEMENTED · NOT_VERIFIED. Tidak ada latihan atau operasi produksi dalam DOC-04.

## Penyedia dan kunci

Sediakan antarmuka terbatas untuk menyimpan, memverifikasi, mengambil dan merotasi objek berdasarkan ID terdaftar. Implementasi awal yang dituju adalah VPS lokal dan Google Drive. Otorisasi Drive khusus backup terpisah dari Google login. Verifikasi akun pemilik, batas akses folder, kuota, biaya, kemampuan unggah lanjutan dan pemulihan sebelum aktivasi. Simpan kredensial pada layanan server terbatas. Evaluasi Restic untuk snapshot harian, belum dipilih atau dipastikan terpasang.

Pemegang kunci pemulihan yang ditunjuk perusahaan menjaga material dekripsi terpisah dari repositori, akun Drive dan Operator pengunduh. Unduhan terenkripsi tidak memberikan kunci. Pulihkan rahasia konfigurasi dari penyimpanan terenkripsi terpisah melalui prosedur akses terotorisasi, periksa versi dan kecocokan tanpa menampilkan nilai di UI atau audit. Batasi akses sementara dan catat penggunaannya. Penunjukan pemegang kunci dan pengganti masih NEEDS_CLARIFICATION.

## Pemulihan database melalui terminal terkendali

1. Tetapkan insiden, otorisasi dan titik pulih. Cocokkan rilis Git, versi MySQL, skema, migrasi, konfigurasi dan cakupan berkas. Ambil backup keselamatan pra-pemulihan bila sumber tersedia. Jika sumber hilang dokumentasikan kondisi dan pertahankan salinan terakhir.
2. Pulihkan dan periksa salinan terisolasi terlebih dahulu. Blokir jaringan keluar, notifikasi nyata, worker, scheduler, Push dan siaran. Periksa dekripsi, integritas, indeks, relasi, audit dan sampel keterkaitan transaksi dengan bukti. Hentikan bila gagal.
3. Setelah simulasi berhasil dan penggantian diotorisasi, aktifkan pemeliharaan, hentikan penulis dan verifikasi titik rollback konsisten. Ambil salinan pengaman terbaru sebelum mengganti sumber produksi yang masih ada. Gunakan akses terminal infrastruktur terbatas, tanpa antarmuka restore web.
4. Sebelum membuka akses, batalkan sesi hasil pemulihan termasuk JWT, token, kanal dan Push lama. Wajibkan login ulang, cocokkan pencabutan akun dan perubahan peran terkini dari sumber tepercaya. Jika status meragukan tolak akses. Cegah pengulangan pekerjaan dan pesan historis. Verifikasi ulang izin, jumlah, relasi, audit dan layanan. Jika gagal tetap tertutup dan pulihkan pasangan data, berkas dan rilis kompatibel dari titik aman.
5. Untuk berkas tunggal atau rentang, pilih objek terdaftar berdasarkan relasi, periksa alasan dan ruang, pulihkan di staging terbatas, uji integritas dan cocokkan identitas bukti sebelum publikasi privat. Jangan menimpa versi sah atau mengubah transaksi historis. Catat hasil setiap berkas.

## Bencana dan sasaran

Siapkan VPS pengganti dengan akses minimum, Docker Compose, Nginx, TLS dan volume privat. Ambil rilis Git kompatibel, pulihkan konfigurasi aman, ambil backup remote terenkripsi dan verifikasi sebelum memulihkan database beserta berkas sesuai prosedur di atas. Sambungkan layanan bertahap sesudah validasi, mulai aplikasi terbatas, kemudian proses latar yang telah direkonsiliasi dan terakhir akses pengguna. Periksa kesehatan serta jalur rollback.

Sasaran awal NEEDS_VERIFICATION — toleransi kehilangan data (RPO) database enam jam dan berkas 24 jam. Waktu pemulihan (RTO) database empat jam dan seluruh sistem delapan jam. Catat umur titik valid, durasi tiap tahap, kegagalan dan hasil latihan. Frekuensi backup tidak menjamin sasaran tercapai.

## Kontrak PROPOSED

BFF meminta ringkasan, riwayat, perkiraan kapasitas, pembuatan, proteksi, status per tujuan, unduhan singkat dan pemulihan berkas beralasan. Laravel memeriksa peran, autentikasi ulang saat unduh, ID terdaftar, idempotensi dan konflik pekerjaan. Jangan menerima path, perintah terminal, SQL, kunci atau tujuan sewenang-wenang.
