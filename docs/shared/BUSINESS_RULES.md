# Aturan bersama

Gunakan [hak per aksi](RBAC_MATRIX.md) dan [tanggal kerja](TIMEZONE.md). Evaluasi masa kerja, status aktif, kalender, izin disetujui dan transaksi masuk sebelum menilai kewajiban. Bedakan pembebasan kewajiban dari izin mencatat kehadiran. Arsip menghentikan kewajiban mendatang dan mempertahankan histori. Koreksi mengubah hasil efektif dengan tetap menjaga bukti asal.

Bila hak berbeda antarperan, gunakan aturan spesifik objek. Akses pemantauan tidak memberikan hak mutasi.

## Konsistensi CRM

- CUS-BR-001 dan EMP-BR-001 menjaga pembuat dan histori saat pemilik nonaktif. Pelanggan arsip tetap terhubung ke target lama menurut CUS-BR-003.
- TGT-BR-001 mencabut akses anggota yang dikeluarkan. Jangan memakai penugasan historis sebagai izin. TSK-FR-001 membatasi penerima baru pada anggota aktif.
- TSK-BR-001 dan ACT-BR-002 mengikat bukti anak pada induk. Lindungi bukti terakhir saat penghapusan. Hitung ulang TGT-BR-002 dari tugas utama saja. Pisahkan capaian manual.
- ACT-BR-001 menjaga satu sumber termasuk rujukan MOD-10. FLW-BR-002 memerlukan aktivitas hasil baru tanpa menghambat penyelesaian tugas.
- ANA-BR-002 menerapkan cakupan sebelum agregasi. Jangan menjumlahkan kontribusi per orang sebagai total perusahaan.

DOC-02.1 menetapkan CUS-BR-004, TGT-BR-004 hingga TGT-BR-007, TSK-BR-004, ACT-BR-003, FLW-BR-003 dan ANA-BR-003. Bedakan transfer pelanggan khusus Admin dari transfer target oleh Admin atau pemilik aktif. Tautan tidak memindahkan kepemilikan. Pembukaan ulang menghitung progres dalam satu transaksi tanpa menggandakan bukti. Arsip target membekukan pekerjaan dan menangguhkan pengingat terkait.

## Prioritas DOC-03

DSH-BR-002 dan CAL-BR-001 berlaku atas catatan lama tentang laporan opsional saat libur. Jika masuk pada hari libur, laporan wajib. Penilaian, pengingat dan ekspor memakai tanggal masuk serta waktu efektif WIB. NTF-BR-001 menyaring kewajiban yang sudah terpenuhi. AUD-BR-001 berlaku khusus untuk audit pusat. PRF-FR-002 tidak memberi akses ke audit. RCP-BR-001 mengatur penyajian rekap tanpa label koreksi. Pertahankan keputusan yang masih NEEDS_CLARIFICATION pada modul pemilik.

## DOC-03.1 · Kewajiban harian APPROVED

Gunakan keputusan yang sama untuk dasbor, monitoring, pengingat, perhitungan laporan dan ekspor. Evaluasi pada tanggal kerja sesuai masa kerja, kalender efektif dan izin. Sejak tanggal efektif nonaktif atau arsip, jangan buat kewajiban baru. Izin, Sakit atau Cuti disetujui membebaskan dari kewajiban yang bertentangan dan harus dibatalkan sebelum absensi.

Pada hari kerja berlaku kewajiban absensi sesuai kalender. Pada akhir pekan nonkerja dan hari libur, masuk bersifat opsional. Tanpa check-in tidak ada kewajiban laporan. Setelah check-in berhasil, laporan wajib termasuk pada libur. Checkout normal memeriksa laporan dahulu. Jika belum ada, buka formulir dan lanjutkan otomatis ke dialog pulang setelah pengiriman berhasil. Hanya satu [sesi aktif](../modules/07-attendance/README.md) per E sebelum 04.00 WIB esok. Mulai batas itu sesi lama tanpa pulang menjadi B tanpa jam rekaan, tidak menghalangi masuk sah berikutnya dan tetap menyimpan kewajiban laporan. Pertahankan tanggal masuk, pengiriman pertama setelah tenggat dalam periode yang diizinkan, dan kunci edit pada tenggat atau pulang yang lebih awal. Pengecualian koreksi Admin mengikuti MOD-08.

## Operasi DOC-04

Gunakan [snapshot identitas](../modules/21-audit-trail/README.md), [cakupan pencabutan](../modules/23-profile-preferences/README.md), [pemilik sah terakhir](../modules/13-customer/README.md), [progres tugas utama](../modules/14-target/README.md) dan [legenda serta riwayat ekspor pribadi](../modules/22-recap-export/README.md). Kehadiran teknis tidak memengaruhi absensi. [Arsip](../architecture/STORAGE.md) menjaga bukti secara independen dari backup. Hak Operator atas metadata tidak membuka isi bisnis.
