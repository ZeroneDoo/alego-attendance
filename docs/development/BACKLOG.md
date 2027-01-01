# Antrean

Dahulukan QA Safari dan keputusan migrasi akun. Ikuti [urutan rekomendasi](IMPLEMENTATION_GAPS.md) serta [roadmap](../product/ROADMAP.md). UI-S4.2, UI-S5 dan 5.6B belum dimulai dalam pekerjaan ini.

## Urutan rekomendasi DOC-03 · PROPOSED

1. Selesaikan fondasi identitas dan RBAC DOC-01, siklus sesi MOD-23 dan audit aman MOD-21. Pastikan histori lama tetap dapat diatribusikan.
2. Selaraskan kalender, absensi, izin dan laporan sebelum rekap. Laksanakan keputusan CRM DOC-02.1 bersama perlindungan transaksi serta antrean 5.5.
3. Ukur VPS. Siapkan queue, scheduler, kotak masuk MOD-20 dan otorisasi realtime bertahap. Rekonsiliasi REST dan pencabutan perangkat harus siap sebelum distribusi luas.
4. Prioritaskan rekap MOD-22 dengan audit dan notifikasi hasil, lalu panel MOD-19 menurut kesiapan sumber termasuk CRM 5.6A. Jangan menampilkan angka buatan untuk modul yang belum tersedia.
5. Tambahkan Push dan pemasangan PWA opsional setelah isolasi perangkat dan privasi cache diuji. MOD-11 dan mode gelap tetap ON_HOLD.

Urutan ini belum dijalankan. Tidak memulai UI-S4.2 atau fase fitur lain.

## Prasyarat rekomendasi untuk DOC-05 · PROPOSED

1. Tetapkan pemegang kunci dan akses darurat, tanggung jawab pemulihan CRM dan perlakuan tenggat saat maintenance. Validasi kebijakan bukti sebelum penghapusan permanen.
2. Susun rencana verifikasi kapasitas VPS, izin Drive, desain kanal privat, snapshot audit, pencabutan JWT serta idempotensi pekerjaan. Pastikan pemantauan terbatas dan rollback tersedia sebelum operasi sensitif.
3. Rencanakan latihan terisolasi untuk pemulihan dan pengukuran RPO/RTO. Uji cakupan arsip independen sebelum pelepasan bukti lokal. Tetapkan tolok ukur Android, iPhone dan Safari.

Tidak ada tahapan tersebut yang dijalankan pada DOC-04.

## Masukan DOC-05A untuk pembahasan DOC-05B

Bahan keputusan, tanpa urutan implementasi final. Gunakan [audit](IMPLEMENTATION_AUDIT.md) dan tetapkan pemilik gap, kontrak konsumen, risiko migrasi dan uji regresi sebelum menyusun fase kecil. Pertahankan deployment kompatibel serta checkpoint per modul. Klarifikasi aturan bisnis terbuka, siapkan isolasi staging atau Docker lokal, bukti restore, QA Safari nyata dan kapasitas antrean. Migrasi primitif bersama mengikuti perubahan modul, tanpa penataan ulang massal.

Alur Git yang disetujui untuk pekerjaan mendatang mencakup main, develop, feature/*, fix/*, docs/* dan tag rilis. Tidak ada pergantian branch, tag, commit atau deployment otomatis pada audit ini.

## DOC-05B · Keputusan per fase

[Roadmap induk](MASTER_ROADMAP.md) mengatur urutan eksekusi berikutnya. Catatan lama tetap konteks historis. Tahan hanya aksi yang bergantung pada jawaban. Simpan keputusan bersama ID, pemberi keputusan dan bukti di checkpoint fase.

- **A · Bisnis.** [CUS-BR-004 dan CUS-BR-005](../modules/13-customer/README.md) sudah diputuskan. Setelah E1 membuat dan Admin mengalihkan ke E2, aktivasi ulang E1 maupun pemulihan arsip atau Sampah mempertahankan E2, pembuat E1 dan seluruh histori. Peringatkan jika E2 nonaktif. Hanya Admin dapat menunjuk pengganti. Keputusan DOC-05C untuk IMP-11C mengizinkan Admin atau pemilik sah aktif berizin sesuai [RBAC](../shared/RBAC_MATRIX.md), tanpa hak otomatis bagi pembuat. Konfirmasi aturan PIC awal (11B), pelepasan relasi terpakai (12A), batas lewat tanpa jam (14A), urutan panel (16B) dan tenggat saat maintenance (20C).
- **A · Absensi.** [ATT-BR-001 dan ATT-TC-001](../modules/07-attendance/README.md) serta [audit](ARCHITECTURE_AUDIT.md) menyangkut masuk kemarin yang belum ditutup saat sudah masuk lagi hari ini, misalnya pukul 01.00 WIB. Keputusan DOC-05C untuk IMP-07C dan IMP-08B membatasi satu sesi aktif. Mulai pukul 04.00 WIB esok, sesi lama yang belum pulang menjadi B tanpa menahan masuk sah berikutnya. Rekonsiliasi data lama masih perlu verifikasi. Login multiperangkat independen, tab browser, pencabutan per perangkat dan agregasi Usage tetap mengikuti MOD-23/24.
- **B · Teknis.** Cocokkan jalur identitas dan invalidasi JWT dengan BFF (01A/02B), pemakai FK dan trigger (03B), dukungan penyedia libur (06A), mekanisme idempotensi dan kanal privat (09A/17A), kecocokan Restic serta izin Drive dengan format backup dan restore (21A). Catat alternatif bila bukti kurang.
- **C · Runtime terisolasi.** Buktikan dekripsi dan restore (00B), lock MySQL (03B), Safari fisik (04A), kamera dan GPS (07C), pengiriman ulang event dan rekoneksi (17B). Ulangi setelah perubahan relevan.
- **D · Infrastruktur.** Ukur ruang disk, beban dan PID sebelum staging bersama (00A/24A), batas worker (09A), ambang pemantauan (20B) serta waktu dan kehilangan data terukur (21B).
- **E · Persetujuan perusahaan.** Tetapkan kustodian kunci serta akses darurat sebelum latihan dengan material nyata (00B), sasaran RPO/RTO dan penanggung jawab pemulihan CRM (21B), otoritas pengaturan bukti, retensi arsip serta syarat penghapusan permanen (22B). Tanpa kebijakan, pertahankan bukti.
