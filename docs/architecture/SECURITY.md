# Keamanan

Periksa cakupan pemilik pada unduhan privat, penolakan akses langsung melalui API dan pencabutan sesi lintas perangkat. Rujuk [audit](../SECURITY_AUDIT_4_7B_1.md) dan [remediasi](../SECURITY_REMEDIATION_4_7B_2_1.md) sesuai versi.

## DOC-04 · Pemisahan kewenangan

Monitoring bisnis mengikuti peran dan objek sumber. Operator hanya mendapat agregat penggunaan, kesehatan teknis, galat tersanitasi dan audit pusat hanya baca. Kehadiran online tidak digunakan untuk absensi atau peringkat. Pencabutan satu sesi tidak memberi izin mengubah akun. Jangan sediakan akses ke aplikasi lain, terminal umum, editor SQL, path bebas, Docker socket atau container berprivilege berlebih.

Backup memulihkan sistem. Arsip menjaga bukti. Pemulihan mengembalikan akses melalui pemeriksaan hak asli. Pembersihan hanya memproses objek yang layak. Download backup terenkripsi sesudah autentikasi ulang Google tidak memberikan kunci, akses isi atau otorisasi Drive. Pisahkan [penitipan kunci](RECOVERY.md) dan [akses bukti](STORAGE.md).

Untuk setiap aksi sensitif, periksa peran dan lingkup di server saat meminta dan mengeksekusi, validasi alasan bila wajib, minta konfirmasi sesuai dampak, audit hasil dan tampilkan galat aman dengan referensi. Gunakan idempotensi bila dapat diulang, cegah pekerjaan bertentangan per objek atau repositori dan hentikan dengan aman jika hak, integritas atau kapasitas belum terbukti.
