# Validasi menurut risiko

Rencana untuk fase mendatang. [33 berkas tes](TEST_COVERAGE_MATRIX.md) hanya inventaris definisi. Gunakan [TC per fase](PHASE_TRACEABILITY.md) dan [QA perangkat](QA_CHECKLIST.md). Periksa ekspektasi lama terutama pengaturan dan libur terhadap aturan disetujui sebelum mengubah tes. Gabungkan seluruh baris relevan.

| Perubahan | Pemeriksaan wajib | Bukti penerimaan |
|---|---|---|
| Markdown | ID, tautan lokal, referensi, graf dan git diff --check serta berkas baru | Tidak ada target hilang atau pemilik ganda |
| F | TypeScript, ESLint berkas berubah, tes frontend relevan, visual dan aksesibilitas terarah | Keyboard, sentuh, fokus, kontras, loading dan error sesuai spesifikasi |
| B | Sintaks PHP, PHPUnit terarah, DB terisolasi, otorisasi positif dan negatif per objek | UI dan server sejalan, kegagalan tidak meninggalkan perubahan parsial |
| API termasuk F/B | Tes kontrak Laravel, kompatibilitas konsumen lama dan baru, integrasi BFF | Status, bentuk respons, validasi dan kesalahan konsisten tanpa token di klien |
| D | MySQL terisolasi, migrasi dan backfill ulang, FK, trigger, lock, balapan serta paritas | [Gerbang data](MIGRATION_STRATEGY.md) lulus, latihan pemulihan untuk risiko tinggi |
| I | Cek isolasi tujuan, kapasitas, health, retry dan pemulihan komponen terkait | Tidak menyentuh produksi atau mengirim pesan nyata |
| Identitas | Login, logout, reset, revoke satu/semua, pindah akun, ganti peran, nonaktif, akses langsung dan dua perangkat | Tab lama, perangkat offline dan cache privat kehilangan akses sesuai cakupan |
| Modul | Integrasi dengan produsen dan konsumen, TC dan QA manual kartu | Bukti alur utama, batas, penolakan dan pemulihan |
| Milestone | Regresi lebih luas pada dependensi, browser relevan, build bila bundling, aset atau runtime berubah | Catat kandidat dan hasil tiap lapisan |
| Rilis | Build produksi, validasi image Docker, latihan deploy terisolasi, smoke, backup dan rollback | [Gerbang rilis](RELEASE_STRATEGY.md) dipenuhi |

## Regresi tambahan

- Chrome desktop dan Microsoft Edge, uji keyboard, zoom, DataTable, Popover dan unduhan privat. Safari macOS dan iPhone Safari fisik, uji klik pertama, portal bertingkat, sentuh tepi, keyboard lunak, scroll dan fokus kembali. Ulangi standalone PWA Safari setelah ganti akun, izin Push ditolak dan offline. Bandingkan tampilan sebelum dan sesudah pada komponen berubah, catat versi dan orientasi.
- Android Chrome dan iPhone fisik, cabut izin kamera/GPS, uji presisi rendah dan jaringan lambat saat unggah, orientasi foto dan retry tanpa bukti ganda. Coba URL privat akun lain sebelum dan sesudah revoke.
- Dua tab dan dua perangkat, adukan koreksi, drag, hapus bukti terakhir serta checkout pada 23.59, 00.01, 03.59 dan penolakan checkout lama mulai 04.00 WIB esok. Uji libur dengan masuk, izin, sesi ganda dan pembatalan setelah laporan. Periksa tanggal asal, versi dan jumlah transaksi.
- Agenda A membuat rentang lintas bulan, SA hanya memantau, E/O ditolak langsung. Periksa lima entri dashboard dan kalender kerja tetap. Uji job berulang dengan worker terputus dan kanal privat dicabut.
- Backup rusak, kunci keliru, ruang habis dan Drive terputus harus terdeteksi. Verifikasi integritas tiap salinan, dekripsi mingguan dan simulasi bulanan terisolasi. Bandingkan DB, file lama dan arsip yang dipulihkan.

Catat per fase, revisi, lingkungan, TC, hasil aktual, bukti tersanitasi dan penguji. Enam kolom independen adalah statis, otomatis, browser, perangkat fisik, staging dan produksi. Nilai NOT_VERIFIED, PASS, FAIL atau N/A dengan alasan. Inspeksi statis tidak mengisi lima kolom lainnya. Saat perencanaan semua eksekusi NOT_VERIFIED.
