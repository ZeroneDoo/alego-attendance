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

1. Tetapkan pemegang kunci dan akses darurat, tanggung jawab pemulihan CRM, hak pemulihan pelanggan setelah transfer dan perlakuan tenggat saat maintenance. Validasi kebijakan bukti sebelum penghapusan permanen.
2. Susun rencana verifikasi kapasitas VPS, izin Drive, desain kanal privat, snapshot audit, pencabutan JWT serta idempotensi pekerjaan. Pastikan pemantauan terbatas dan rollback tersedia sebelum operasi sensitif.
3. Rencanakan latihan terisolasi untuk pemulihan dan pengukuran RPO/RTO. Uji cakupan arsip independen sebelum pelepasan bukti lokal. Tetapkan tolok ukur Android, iPhone dan Safari.

Tidak ada tahapan tersebut yang dijalankan pada DOC-04.

## Masukan DOC-05A untuk pembahasan DOC-05B

Bahan keputusan, tanpa urutan implementasi final. Gunakan [audit](IMPLEMENTATION_AUDIT.md) dan tetapkan pemilik gap, kontrak konsumen, risiko migrasi dan uji regresi sebelum menyusun fase kecil. Pertahankan deployment kompatibel serta checkpoint per modul. Klarifikasi aturan bisnis terbuka, siapkan isolasi staging atau Docker lokal, bukti restore, QA Safari nyata dan kapasitas antrean. Migrasi primitif bersama mengikuti perubahan modul, tanpa penataan ulang massal.

Alur Git yang disetujui untuk pekerjaan mendatang mencakup main, develop, feature/*, fix/*, docs/* dan tag rilis. Tidak ada pergantian branch, tag, commit atau deployment otomatis pada audit ini.
