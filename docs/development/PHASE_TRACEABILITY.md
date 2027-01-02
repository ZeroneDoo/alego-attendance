# Jejak DOC-05B

## Lima belas P0

Fase pertama yang bertanggung jawab atas risiko. Lanjutan dan dependensi ada di [kartu](IMPLEMENTATION_PHASES.md). M berarti konflik statis, P cakupan parsial dan V perlu bukti. Tidak ada konfirmasi insiden produksi. SA super_admin, A admin, E employee, O operator.

| ID | Bukti | MOD terdampak | Fase | Penyebab atau ketidakpastian | Regresi dan kompatibilitas produksi |
|---|---|---|---|---|---|
| AUTH-FR-001 | M | 01/03 | IMP-01A | Akun A bercampur profil E, O sulit dipulihkan|Migrasikan sampel bertaut Google tanpa mengganti subject, uji pemulihan E/O |
| AUTH-BR-001 | P | 01/23 | IMP-01B | Keunikan SA dan invalidasi menyeluruh belum terbukti|Coba SA kedua bersamaan dan akses setelah nonaktif, jaga akses pemulihan sah |
| RBAC-FR-001 | M | 02/05/13–17 | IMP-02A | SA bisa menulis CRM, menu pengaturan berbeda|Tolak mutasi langsung dan lewat UI termasuk klien lama, pantauan tetap ada |
| RBAC-BR-001 | P | 02/03/07/27 | IMP-02A | Cakupan penerima dan berkas O belum terbukti merata|Coba ID E arsip dan foto lewat URL lama, pertahankan referensi lama |
| ATT-BR-001 | M | 06/07/10 | IMP-08B | Pulang mengunci tanggal kini tanpa syarat laporan|Uji libur masuk, 00.01, 04.00 dan sesudahnya dengan retry, tanggal asal tetap |
| COR-FR-001 | M | 07/08/21 | IMP-07A | SA dapat menulis dan alasan nullable|Tolak SA dan alasan kosong, adukan dua versi tanpa mengubah histori lama |
| CUS-BR-001 | M | 13/14 | IMP-11A | created_by memberi hak keliru setelah alih|Tolak edit E lama, pembuat dan target lama tetap |
| TSK-FR-001 | M | 14/15 | IMP-13A | SA bisa menulis dan hak penerima berbeda antaraksi|Uji ubah dan pindah langsung per peran, replay drag menjaga revisi |
| ACT-BR-002 | M | 15/16 | IMP-13B | Kontrol penulis dan rekonsiliasi berisiko menghilangkan bukti|Tolak edit A atas karya E dan hapus bukti terakhir serentak, file lama terbaca |
| DSH-BR-002 | M | 07/10/19 | IMP-08B | Pintasan memakai tanggal kini|Uji libur dan batal setelah kirim lintas malam, satu laporan tersimpan |
| AUD-FR-002 | M | 01/21 | IMP-03A | Log kurang konteks hasil dan permintaan|Telusuri sukses dan gagal tanpa rahasia, log lama tetap terbaca |
| AUD-BR-003 | M | 03/21 | IMP-03A | Join akun kini mengubah tampilan histori|Ganti nama dan peran, snapshot baru tetap dan nilai lama tak diketahui ditandai |
| PRF-BR-003 | M | 01/23/24 | IMP-02B | Cabut semua saat ganti sandi dapat memutus sesi sah|Cabut satu perangkat offline lalu sambungkan, uji reset semua dan isolasi akun |
| BKP-BR-001 | V | 26/27 | IMP-00B | Enkripsi dan batas salinan belum terbukti|Periksa isi terisolasi, tolak rekursi dan staging, jaga salinan valid lama |
| BKP-FR-003 | V | 07/26/27 | IMP-00B | Pemulihan tiga tingkat belum terbukti|Uji korupsi, dekripsi dan restore terisolasi, cocokkan hash sebelum perubahan |

Antisipasi risiko sebelum fitur lengkap. IMP-02A membatasi mutasi SA, akses langsung bukti privat dan koreksi tanpa alasan. IMP-03B mengamankan cascade sebelum transisi. IMP-06B menyelesaikan libur yang masih optional. IMP-07C mengunci tanggal asal sebelum IMP-08B. Risiko Safari P1 perlu reproduksi di IMP-04A. Prioritas ini tidak menambah ID P0.

## Penanggung jawab gap

Satu koordinator per [gap](IMPLEMENTATION_GAPS.md). Dua angka pertama fase menentukan milestone. Prasyarat keras, tindakan rinci, uji manual dan pemulihan mengikuti kartu pemilik serta setiap fase kontributor. Koordinator menutup gap hanya sesudah semua bagian terkait lulus. MOD-11 tetap pada pengelola produk tanpa fase eksekusi. Tidak membuat skor atau peringkat. Verifikasi batas ini pada tinjauan cakupan.

| Gap | Modul | Prioritas | Koordinator | Fokus resolusi | Prasyarat koordinator | Bukti penutupan |
|---|---|---|---|---|---|---|
| GAP-01 | 01 | P0 | IMP-01A | Identitas dan pengelolaan akun terpisah | 00B | Masuk ulang akun tertaut tanpa profil E palsu, periksa akun ambigu ditahan |
| GAP-02 | 02 | P0 | IMP-02A | Izin per objek di UI dan server | 01B | Ulangi URL dan aksi lama sebagai SA/O, cek A sah dan E hanya foto sendiri |
| GAP-03 | 03 | P1 | IMP-01C | Masa kerja, foto dan histori akun | 02B,03B,04A | Arsipkan E, cek sesi putus, tugas lama bertanda dan assignment baru ditolak |
| GAP-04 | 04 | P1 | IMP-05B | Transfer dan arsip divisi | 01C,04B | Coba nama beda kapitalisasi, transfer aktif lalu restore dan cek hitungan |
| GAP-05 | 05 | P1 | IMP-05A | Identitas perusahaan dan hak jadwal | 02A,04B,03B | Jadwalkan besok sebagai A, cek hari ini tetap dan logo hanya SA |
| GAP-06 | 06 | P1 | IMP-06A | Kalender dan kewajiban efektif | 05A | Coba rentang libur dan hari khusus tanpa alasan, cek penolakan |
| GAP-07 | 07 | P0 | IMP-08B | Checkout tanggal asal dan laporan prasyarat | 07C,08A | Uji API sebelum batas dan tolak sesi lama mulai 04.00 WIB, laporan tetap, retry tunggal dan koreksi A |
| GAP-08 | 08 | P0 | IMP-07A | Koreksi A beralasan dan histori privat | 03B,01C | Kirim versi sama dua kali, cek satu hasil dan pembatalan keluar dari total |
| GAP-09 | 09 | P1 | IMP-07B | Pengajuan E dan keputusan A | 06B,01C | Uji mundur tiga dan empat hari, cek keputusan hanya A dan laporan sesuai status |
| GAP-10 | 10 | P1 | IMP-08A | Kirim, edit dan buka ulang terpisah | 06B,01C,04C | Kirim terlambat, uji edit setelah batas dan buka ulang A beralasan |
| GAP-11 | 11 | – | ON_HOLD | Tahan evaluasi dan peringkat | Keputusan produk | Tanpa aktivasi |
| GAP-12 | 12 | P1 | IMP-11D | Transfer pelanggan saat arsip kategori | 01C,04B | Arsip tanpa pengganti ditolak, pulihkan dan cek jumlah |
| GAP-13 | 13 | P2 | IMP-11B | PIC, duplikasi dan status relasi | 11A,04B,11D | Coba email sama, ubah PIC dan cek satu utama serta target lama tetap |
| GAP-14 | 14 | P1 | IMP-12B | Rasio akar dan angka capaian | 12A | Coba kosong lalu satu dari dua akar selesai, periksa 0 dan 50 persen meski ada anak |
| GAP-15 | 15 | P0 | IMP-13A | Izin tugas, alternatif indikator dan bukti | 01C | Bandingkan penerima, pembuat dan SA via API dan Board, cek rollback penolakan |
| GAP-16 | 16 | P2 | IMP-13D | Penulis, tipe dan waktu aktivitas | 13C,08A | Coba waktu mendatang dan berkas keenam, cek aktivitas sekali per lini masa |
| GAP-17 | 17 | P2 | IMP-14A | Jadwal berstatus serta hasil baru | 13D | Gagalkan simpan hasil dan cek satu jadwal tetap terbuka |
| GAP-18 | 18 | P2 | IMP-16A | Filter dan ringkasan operasional | 14B,12C,10A | Bandingkan dua penerima satu tugas dan periode lalu, total perusahaan tetap satu |
| GAP-19 | 19 | P2 | IMP-16B | Panel per peran dan shortcut | 16A,15B,08B | Buka empat peran, ubah filter per tab dan cek agenda serta akses langsung |
| GAP-20 | 20 | P2 | IMP-17B | Kotak masuk dan pengingat relevan | 17A,09B,14B,15A,07B,04A | Ulangi event dan cabut izin saat reconnect, cek satu pesan sah dan 99+ |
| GAP-21 | 21 | P1 | IMP-03A | Audit terbatas dengan histori terjaga | 02A | Ubah nama dan peran, lihat identitas saat kejadian dan ID permintaan tanpa token |
| GAP-22 | 22 | P1 | IMP-10A | Generator dan hasil berizin | 08B,05B | Uji batas setahun, libur masuk dan periode terbuka tanpa alfa dini |
| GAP-23 | 23 | P1 | IMP-18A | Profil dan perangkat mandiri | 01D,04B | Uji crop, masuk ulang Google, ganti sandi dan cabut perangkat lain |
| GAP-24 | 24 | P2 | IMP-19A | Presence dan statistik privat | 17B | Uji dua perangkat pada batas 5 dan 15 menit, cek status teraktif |
| GAP-25 | 25 | P1 | IMP-20A | Error, health dan maintenance manual | 03A,04A | Kirim dua error setara dan validasi biasa, cek satu grup tanpa payload |
| GAP-26 | 26 | P0 | IMP-00B | Backup terenkripsi dan restore teruji | 00A | Cocokkan jumlah dan hash hasil restore, coba kunci salah dan salinan rusak |
| GAP-27 | 27 | P1 | IMP-22A | Bukti, inventaris dan arsip terkendali | 07C,20B | Bandingkan watermark, EXIF dan hash, cek Missing dan Corrupted terpisah |
| GAP-031A | 01 | P0 | IMP-02B | Sesi dan sumber identitas audit | 03A | Putus satu perangkat offline, sambung lagi, cek kanal tertolak dan perangkat lain sah |
| GAP-031B | 22 | P1 | IMP-10B | Privasi rekap. Legenda tercakup di GAP-22 | 10A,09B | Coba pemohon lain dan lewat 24 jam, cek riwayat 30 hari |
| GAP-031C | 13 | P1 | IMP-11C | Uji pemilik terakhir, pisahkan izin pemrakarsa | 11A | Uji arsip dan Sampah setelah alih, izinkan A atau pemilik aktif berizin, tolak pembuat lama, hanya A bila pemilik nonaktif |
| GAP-CRM-01 | 14 | P0 | IMP-12A | Alih pemilik dan relasi pelanggan | 11A,04B | Cabut anggota, cek URL ditolak dan alih sah menjaga keanggotaan aktif |
| GAP-CRM-02 | 15 | P0 | IMP-13B | Lindungi bukti saat rekonsiliasi | 13A | Coba A mengedit karya E dan hapus dua bukti paralel, minimal satu tetap saat diwajibkan |
| GAP-RT-01 | 20 | P2 | IMP-17A | Kanal dan cache privat | 02B,09A | Coba kanal akun lain dan sesi dicabut, pastikan keduanya ditolak |
| GAP-UI-01 | UI | P1 | IMP-04A | Interaksi Safari belum dikonfirmasi | 00A | Sentuh kontrol bersarang, tutup dan cek fokus pemicu di Safari dengan keyboard |
| GAP-EVT-01 | Agenda | P2 | IMP-15A | Kalender agenda mandiri | 03B | Coba A menulis, SA membaca dan E/O ditolak, cek jadwal kerja tetap |

## Kebutuhan

[Matriks sumber](IMPLEMENTATION_MATRIX.md) menetapkan target lengkap termasuk syarat gabungan. Pemilik mengoordinasikan seluruh target. Pekerjaan pendukung di kartu lain tidak memindahkan kepemilikan. Contoh AUTH-FR-001 memakai form 01D, TSK-FR-001 memakai editor 13C, RPT-FR-001 memakai tautan 13D, NTF-FR-002 memakai Push 18B dan BKP-FR-003 memakai jadwal 21A serta latihan 21B. Uji ulang saat integrasi sebelum menutup ID.

| ID | Prioritas | Strategi | Pemilik | Gap |
|---|---|---|---|---|
| AUTH-FR-001 | P0 | Koreksi | IMP-01A | GAP-01 |
| AUTH-BR-001 | P0 | Lengkapi | IMP-01B | GAP-01 |
| RBAC-FR-001 | P0 | Koreksi | IMP-02A | GAP-02 |
| RBAC-BR-001 | P0 | Lengkapi | IMP-02A | GAP-02 |
| EMP-FR-001 | P1 | Lengkapi | IMP-01C | GAP-03 |
| EMP-BR-001 | P1 | Lengkapi | IMP-01C | GAP-03 |
| DIV-FR-001 | P1 | Lengkapi | IMP-05B | GAP-04 |
| DIV-BR-001 | P1 | Koreksi | IMP-05B | GAP-04 |
| CFG-FR-001 | P1 | Koreksi | IMP-05A | GAP-05 |
| CFG-BR-001 | P1 | Lengkapi | IMP-05A | GAP-05 |
| CAL-FR-001 | P1 | Koreksi | IMP-06A | GAP-06 |
| CAL-BR-001 | P1 | Koreksi | IMP-06B | GAP-06 |
| ATT-FR-001 | P1 | Lengkapi | IMP-07C | GAP-07 |
| ATT-BR-001 | P0 | Koreksi | IMP-08B | GAP-07 |
| COR-FR-001 | P0 | Koreksi | IMP-07A | GAP-08 |
| COR-BR-001 | P1 | Koreksi | IMP-07A | GAP-08 |
| LEV-FR-001 | P1 | Koreksi | IMP-07B | GAP-09 |
| LEV-BR-001 | P1 | Lengkapi | IMP-07B | GAP-09 |
| RPT-FR-001 | P1 | Lengkapi | IMP-08A | GAP-10 |
| RPT-BR-001 | P1 | Koreksi | IMP-08A | GAP-10 |
| PERF-FR-001 | – | Tunda | ON_HOLD | GAP-11 |
| RCP-FR-001 | P1 | Bangun | IMP-10A | GAP-22 |
| RCP-BR-001 | P1 | Lengkapi | IMP-10A | GAP-22 |
| RCP-FR-002 | P1 | Bangun | IMP-10C | GAP-22 |
| RCP-FR-003 | P1 | Bangun | IMP-10C | GAP-22 |
| RCP-BR-002 | P1 | Bangun | IMP-10C | GAP-22 |
| RCP-BR-003 | P1 | Bangun | IMP-10A | GAP-22 |
| RCP-BR-004 | P1 | Bangun | IMP-10B | GAP-031B |
| CAT-FR-001 | P1 | Koreksi | IMP-11D | GAP-12 |
| CAT-BR-001 | P1 | Koreksi | IMP-11D | GAP-12 |
| CUS-FR-001 | P2 | Koreksi | IMP-11B | GAP-13 |
| CUS-FR-002 | P2 | Koreksi | IMP-11B | GAP-13 |
| CUS-BR-001 | P0 | Koreksi | IMP-11A | GAP-CRM-01 |
| CUS-BR-002 | P2 | Lengkapi | IMP-11B | GAP-13 |
| CUS-BR-003 | P2 | Lengkapi | IMP-11B | GAP-13 |
| CUS-BR-004 | P1 | Bangun | IMP-11A | GAP-CRM-01 |
| CUS-BR-005 | P1 | Verifikasi | IMP-11C | GAP-031C |
| TGT-FR-001 | P2 | Koreksi | IMP-12A | GAP-14 |
| TGT-FR-002 | P2 | Bangun | IMP-12C | GAP-14 |
| TGT-BR-001 | P1 | Lengkapi | IMP-12A | GAP-14 |
| TGT-BR-002 | P1 | Koreksi | IMP-12B | GAP-14 |
| TGT-BR-003 | P2 | Lengkapi | IMP-12B | GAP-14 |
| TGT-BR-004 | P1 | Bangun | IMP-12A | GAP-CRM-01 |
| TGT-BR-005 | P2 | Bangun | IMP-12C | GAP-14 |
| TGT-BR-006 | P1 | Koreksi | IMP-12A | GAP-CRM-01 |
| TGT-BR-007 | P1 | Lengkapi | IMP-14B | GAP-CRM-02 |
| TSK-FR-001 | P0 | Koreksi | IMP-13A | GAP-15 |
| TSK-FR-002 | P2 | Lengkapi | IMP-13C | GAP-15 |
| TSK-BR-001 | P1 | Koreksi | IMP-13C | GAP-15 |
| TSK-BR-002 | P1 | Koreksi | IMP-13B | GAP-CRM-02 |
| TSK-BR-003 | P1 | Lengkapi | IMP-13C | GAP-15 |
| TSK-BR-004 | P1 | Koreksi | IMP-13C | GAP-CRM-02 |
| ACT-FR-001 | P2 | Koreksi | IMP-13D | GAP-16 |
| ACT-FR-002 | P2 | Lengkapi | IMP-13D | GAP-16 |
| ACT-BR-001 | P2 | Lengkapi | IMP-13D | GAP-16 |
| ACT-BR-002 | P0 | Koreksi | IMP-13B | GAP-CRM-02 |
| ACT-BR-003 | P1 | Verifikasi | IMP-13D | GAP-CRM-02 |
| FLW-FR-001 | P2 | Lengkapi | IMP-14A | GAP-17 |
| FLW-FR-002 | P2 | Bangun | IMP-17C | GAP-20 |
| FLW-BR-001 | P2 | Koreksi | IMP-14A | GAP-17 |
| FLW-BR-002 | P2 | Bangun | IMP-14A | GAP-17 |
| FLW-BR-003 | P2 | Lengkapi | IMP-14B | GAP-CRM-02 |
| ANA-FR-001 | P2 | Lengkapi | IMP-16A | GAP-18 |
| ANA-FR-002 | P2 | Lengkapi | IMP-16A | GAP-18 |
| ANA-BR-001 | P2 | Lengkapi | IMP-16A | GAP-18 |
| ANA-BR-002 | P2 | Pertahankan | IMP-16A | — |
| ANA-BR-003 | P2 | Lengkapi | IMP-16A | GAP-18 |
| DSH-FR-001 | P2 | Lengkapi | IMP-16B | GAP-19 |
| DSH-FR-002 | P2 | Lengkapi | IMP-16A | GAP-18 |
| DSH-FR-003 | P2 | Lengkapi | IMP-16B | GAP-19 |
| DSH-BR-001 | P2 | Lengkapi | IMP-16B | GAP-19 |
| DSH-BR-002 | P0 | Koreksi | IMP-08B | GAP-07 |
| NTF-FR-001 | P2 | Bangun | IMP-17B | GAP-20 |
| NTF-FR-002 | P2 | Bangun | IMP-17B | GAP-20 |
| NTF-BR-001 | P2 | Bangun | IMP-17C | GAP-20 |
| NTF-BR-002 | P2 | Bangun | IMP-17A | GAP-RT-01 |
| AUD-BR-001 | P1 | Lengkapi | IMP-03C | GAP-21 |
| AUD-FR-001 | P1 | Lengkapi | IMP-03C | GAP-21 |
| AUD-BR-002 | P1 | Lengkapi | IMP-03A | GAP-21 |
| AUD-FR-002 | P0 | Koreksi | IMP-03A | GAP-031A |
| AUD-FR-003 | P2 | Lengkapi | IMP-03C | GAP-21 |
| AUD-BR-003 | P0 | Koreksi | IMP-03A | GAP-031A |
| PRF-BR-001 | P1 | Lengkapi | IMP-18A | GAP-23 |
| PRF-FR-001 | P2 | Lengkapi | IMP-18A | GAP-23 |
| PRF-BR-002 | P2 | Lengkapi | IMP-18A | GAP-23 |
| PRF-FR-002 | P1 | Koreksi | IMP-18A | GAP-23 |
| PRF-FR-003 | P1 | Lengkapi | IMP-18A | GAP-23 |
| PRF-FR-004 | P2 | Bangun | IMP-18B | GAP-RT-01 |
| PRF-BR-003 | P0 | Koreksi | IMP-02B | GAP-031A |
| USG-FR-001 | P3 | Lengkapi | IMP-19B | GAP-24 |
| USG-FR-002 | P3 | Lengkapi | IMP-19B | GAP-24 |
| USG-BR-001 | P2 | Koreksi | IMP-19A | GAP-24 |
| USG-FR-003 | P3 | Lengkapi | IMP-19B | GAP-24 |
| USG-BR-002 | P1 | Bangun | IMP-19B | GAP-031A |
| OPS-FR-001 | P2 | Lengkapi | IMP-20A | GAP-25 |
| OPS-BR-001 | P1 | Verifikasi | IMP-20A | GAP-25 |
| OPS-FR-002 | P2 | Lengkapi | IMP-20A | GAP-25 |
| OPS-BR-002 | P2 | Bangun | IMP-20A | GAP-25 |
| OPS-FR-003 | P2 | Lengkapi | IMP-20B | GAP-25 |
| OPS-FR-004 | P2 | Bangun | IMP-20B | GAP-25 |
| OPS-FR-005 | P2 | Lengkapi | IMP-20B | GAP-25 |
| OPS-FR-006 | P1 | Bangun | IMP-20C | GAP-25 |
| BKP-FR-001 | P2 | Bangun | IMP-21A | GAP-26 |
| BKP-BR-001 | P0 | Verifikasi | IMP-00B | GAP-26 |
| BKP-FR-002 | P1 | Bangun | IMP-21A | GAP-26 |
| BKP-BR-002 | P1 | Bangun | IMP-21B | GAP-26 |
| BKP-FR-003 | P0 | Verifikasi | IMP-00B | GAP-26 |
| BKP-FR-004 | P1 | Bangun | IMP-21B | GAP-26 |
| STO-FR-001 | P2 | Lengkapi | IMP-22A | GAP-27 |
| STO-FR-002 | P3 | Bangun | IMP-22A | GAP-27 |
| STO-BR-001 | P1 | Bangun | IMP-22A | GAP-27 |
| STO-FR-003 | P1 | Koreksi | IMP-22A | GAP-27 |
| STO-BR-002 | P1 | Bangun | IMP-22B | GAP-27 |
| STO-FR-004 | P1 | Bangun | IMP-22B | GAP-27 |

## Skenario penerimaan

Satu koordinator uji per TC. Lakukan bagian relevan sejak fase sumber, ulangi skenario utuh setelah seluruh konsumen tersedia di 23A. [Definisi tes](TEST_COVERAGE_MATRIX.md) dan [regresi tambahan](TESTING_STRATEGY.md) tetap terpisah.

| TC | Koordinator |
|---|---|
| AUTH-TC-001 | IMP-01C |
| RBAC-TC-001 | IMP-02A |
| EMP-TC-001 | IMP-01C |
| DIV-TC-001 | IMP-05B |
| CFG-TC-001 | IMP-05A |
| CAL-TC-001 | IMP-06B |
| ATT-TC-001 | IMP-08B |
| COR-TC-001 | IMP-07A |
| LEV-TC-001 | IMP-07B |
| RPT-TC-001 | IMP-08A |
| CAT-TC-001 | IMP-11D |
| CUS-TC-001 | IMP-11A |
| CUS-TC-002 | IMP-11B |
| CUS-TC-003 | IMP-11C |
| TGT-TC-001 | IMP-12B |
| TGT-TC-002 | IMP-12A |
| TGT-TC-003 | IMP-13C |
| TGT-TC-004 | IMP-12C |
| TGT-TC-005 | IMP-12B |
| TSK-TC-001 | IMP-13C |
| TSK-TC-002 | IMP-13C |
| TSK-TC-003 | IMP-14B |
| TSK-TC-004 | IMP-13C |
| ACT-TC-001 | IMP-13D |
| ACT-TC-002 | IMP-13D |
| ACT-TC-003 | IMP-13B |
| FLW-TC-001 | IMP-14A |
| FLW-TC-002 | IMP-14A |
| FLW-TC-003 | IMP-14B |
| ANA-TC-001 | IMP-16A |
| ANA-TC-002 | IMP-16A |
| DSH-TC-001 | IMP-16B |
| DSH-TC-002 | IMP-08B |
| NTF-TC-001 | IMP-17B |
| NTF-TC-002 | IMP-17C |
| NTF-TC-003 | IMP-18B |
| AUD-TC-001 | IMP-03C |
| AUD-TC-002 | IMP-03C |
| RCP-TC-001 | IMP-10A |
| RCP-TC-002 | IMP-10C |
| RCP-TC-003 | IMP-17C |
| RCP-TC-004 | IMP-10B |
| PRF-TC-001 | IMP-18A |
| PRF-TC-002 | IMP-18A |
| PRF-TC-003 | IMP-18B |
| PRF-TC-004 | IMP-02B |
| USG-TC-001 | IMP-19A |
| USG-TC-002 | IMP-19B |
| OPS-TC-001 | IMP-20A |
| OPS-TC-002 | IMP-20B |
| OPS-TC-003 | IMP-20C |
| BKP-TC-001 | IMP-21A |
| BKP-TC-002 | IMP-21B |
| STO-TC-001 | IMP-22A |
| STO-TC-002 | IMP-22B |
| STO-TC-003 | IMP-22B |
| STO-TC-004 | IMP-22B |

Rekonsiliasi DOC-05A menghasilkan 27 modul, 114 FR/BR (1 pertahankan, 45 lengkapi, 33 koreksi, 29 bangun, 5 verifikasi, 1 tunda), P0/P1/P2/P3 sebanyak 15/51/43/4 ditambah satu ditahan. Ada 57 TC, 33 berkas definisi tes dan 35 gap termasuk UI serta agenda.

## Bukti lokal IMP-00B

[Latihan sintetis](../PROGRESS.md#imp-00b-local) lulus tiga tingkat pemeriksaan satu kali untuk GAP-26, BKP-BR-001 dan BKP-FR-003. Cakupan jadwal, rotasi, penyimpanan remote dan pemulihan terintegrasi tetap terbuka untuk IMP-21. Status audit historis dipertahankan.

## Bukti lokal IMP-01A

[AUTH-FR-001 dan GAP-01](../PROGRESS.md#imp-01a-identity) · Pemetaan peran dan login ulang A/O teruji. Cakupan pemulihan E/O berada di kartu 01D. Regresi bootstrap tidak menutup AUTH-BR-001 atau AUTH-TC-001 milik proteksi siklus akun.

## Bukti lokal IMP-01B

[AUTH-BR-001 dan GAP-01](../PROGRESS.md#imp-01b-lifecycle) · SA ganda, perubahan SA, dua sesi E dan pemulihan administratif diperiksa. AUTH-TC-001 tetap dikoordinasikan oleh IMP-01C, termasuk integrasi siklus karyawan. IMP-02B memeriksa pencabutan lintas kanal.

## Bukti lokal IMP-02A

[RBAC-FR-001, RBAC-BR-001 dan GAP-02](../PROGRESS.md#imp-02a-final) · RBAC-TC-001 mencakup penolakan SA ke audit, O menulis pelanggan serta E memulihkan pelanggan lain. Bukti tambahan mencakup foto lintas akun, keanggotaan aktif, penerima dan pembatasan mutasi. Pengujian navigasi dan BFF menggunakan fungsi izin. Browser dan sesi NextAuth langsung belum diverifikasi.

## Bukti IMP-03A

[Validasi](../PROGRESS.md#imp-03a-a) · AUD-FR-002 dan AUD-BR-003 → AccountTest (snapshot, migrasi legacy, akses Operator), GoogleTest (korelasi permintaan). AUD-BR-002 → AccountTest (sanitasi dan login gagal), TaskWorkflowTest (reorder). AUD-TC-001 dan AUD-TC-002 tetap untuk verifikasi lengkap IMP-03C.

## Bukti IMP-02B

[PRF-BR-003 → PRF-TC-004](../PROGRESS.md#imp-02b) · AccountTest (akses pemilik, logout konkuren, replay, deaktivasi), GoogleTest (perubahan sandi, reset dan regresi identitas), session-resolution.test.mjs (penolakan, ketidaktersediaan dan rekoneksi simulasi). TC parsial sampai QA browser dan kanal tersedia.

## IMP-03B · Bukti pendukung

[HistoricalReferencesTest](../../backend/tests/Feature/HistoricalReferencesTest.php) menguji EMP-BR-001 (bagian EMP-TC-001) dan COR-FR-001, COR-BR-001 (bagian COR-TC-001) pada jalur penghapusan induk, arsip dan histori. AttendanceTest memeriksa bukti serta konkurensi koreksi. [Checkpoint](../PROGRESS.md#imp-03b). Kartu pemilik 01C dan 07A tetap berlaku.

## IMP-04A · UI-HF-01 → GAP-UI-01

[Fixture CDP](../../frontend_v2/tests/browser/overlay-check.mjs) dan [QA perangkat](QA_CHECKLIST.md#imp-04a-iphone). Bukti Chrome hanya untuk fungsi yang disebut dalam [checkpoint](../PROGRESS.md#imp-04a). Safari tetap terbuka.

IMP-04A.1 · UI-HF-01 dan GAP-UI-01 → [Playwright](../../frontend_v2/tests/browser/overlay-playwright.mjs), [checkpoint](../PROGRESS.md#imp-04a1) dan [verifikasi rilis](QA_CHECKLIST.md#imp-04a-iphone).
