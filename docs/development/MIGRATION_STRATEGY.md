# Migrasi bertahap

## Data produksi

Gunakan [audit data](DATA_COMPATIBILITY_AUDIT.md) dan risiko per ID di [matriks](IMPLEMENTATION_MATRIX.md). Pemilik perubahan adalah fase penulis pada [kartu](IMPLEMENTATION_PHASES.md). D menunjukkan area evaluasi, pembuatan migrasi hanya setelah memeriksa kekurangan skema nyata. Ambil risiko tertinggi dari ID dan jenis operasi.

| Risiko | Pemilik dan batas | Bukti sebelum beralih |
|---|---|---|
| Tinggi · identitas | 01A/B/C, 02B dan 03A memisahkan profil, sesi dan snapshot pelaku | Cocokkan ID dan subject, cek SA tunggal, akun nonaktif, reset global, cabut satu perangkat dan akses token lama. Jangan menghidupkan sesi dicabut saat rollback |
| Tinggi · referensi | 03B menginventaris seluruh FK termasuk cascade employee ke attendance. 05B–08B menjaga histori divisi, kalender, versi, izin, koreksi, laporan dan tanggal masuk | Uji pembatasan hapus sebelum mengganti FK. Periksa trigger MySQL yang melarang UPDATE/DELETE histori koreksi, hak DDL, indeks unik dan lock bersamaan. Jangan mematikan trigger untuk backfill |
| Tinggi · CRM | 11A–14B memisahkan pembuat, pemilik, anggota dan bukti | Cocokkan relasi aktif dan arsip, periksa target tanpa akar, revisi, alih serta bukti terakhir dengan transaksi paralel. Jangan menebak pemilik dari pembuat |
| Tinggi · artefak | 10B, 21A/B dan 22A/B menjaga hasil privat, salinan dan lokasi bukti | Uji pembaca JPEG lama bersama WebP baru maksimal 1280 dan mutu awal 75–80%, watermark dan EXIF sesuai spesifikasi. Verifikasi otorisasi, ukuran dan hash tiap objek per format, relasi, restore dan pembacaan ulang sebelum beralih |
| Sedang · tambahan mandiri | 09A, 15A, 17B, 19A dan 20A untuk status job, agenda, pesan, interval dan insiden | Uji data kosong, retry, indeks, akun terpisah, retensi dan biaya lock. Naikkan ke tinggi bila menyentuh histori sensitif |
| Rendah | 04A–C dan perubahan presentasi tanpa perubahan data | Uji baca lama, kesetaraan nilai dan fallback |

1. **Expand.** Setelah isolasi 00A dan bukti 00B, inventaris konsumen API, BFF, scheduler, worker dan versi lama. Latih pada MySQL 8 terisolasi dengan data sintetis representatif. Tambahkan struktur kompatibel, misalnya kolom nullable atau relasi paralel. Periksa dampak lock, volume, versi server, zona WIB dan collation. Uji aplikasi lama dan baru berdampingan. SQLite saja tidak cukup.
2. **Migrate.** Proses per rentang kunci stabil dengan batas batch, transaksi pendek, posisi lanjut, indikator gagal dan pengulangan aman. Rekonsiliasi perubahan selama penyalinan. Bandingkan hitungan sumber dan tujuan per status, null, orphan, duplikat, total, hash dan sampel lintas periode. Snapshot hanya dari bukti saat kejadian. Tandai informasi lama tak diketahui, termasuk jam dan aktor. Isolasi konflik untuk peninjauan. Berkas disalin dan diverifikasi sebelum mengganti referensi, jalur upload lama tetap tersedia.
3. **Contract.** Alihkan pembacaan bertahap setelah paritas. Catat konsumen lama yang telah dilepas termasuk job tertunda. Pisahkan penghentian struktur lama ke rencana produksi tersendiri setelah jendela rollback, backup baru, latihan restore dan persetujuan. Arsip memerlukan 21B dan 22B serta kebijakan retensi. Tidak ada otorisasi hapus permanen atau reset.

Jika ditemukan selisih, hentikan batch, simpan posisi dan aktifkan pembaca kompatibel. DDL MySQL dan data yang sudah ditransformasi tidak selalu bisa dibalik lewat rollback transaksi. Bila versi lama tak aman, batasi penulisan dan pilih perbaikan maju atau pemulihan terisolasi dengan rekonsiliasi transaksi sejak backup serta persetujuan sebelum berpindah.

## UI per modul

[Inventaris UI](UI_MIGRATION_AUDIT.md) dan [sistem desain](../DESIGN_SYSTEM.md) menjaga UI-S1 sampai UI-S4.1. Gunakan shadcn/ui resmi new-york dan Radix, token emerald, Lucide, Motion dengan reduced motion. Pertahankan adaptor, DataTable TanStack, Query per akun dan fallback native beralasan teknis atau aksesibilitas. Catat alasan dan skenario uji. Dilarang menimpa kustomisasi tanpa tinjauan.

- **UI-S4.2** · 04A mereproduksi pointer Safari pada FormDialog, Sheet dan dialog bertingkat. Periksa portal teratas, fokus kembali, header dan footer tetap, isi bergulir, keyboard seluler, sentuhan dan safe area. Perbaiki hanya kegagalan teramati. 04B menyatukan Popover, Command, DropdownMenu dan Calendar desktop dengan Bottom Sheet seluler, pencarian dan pilihan aktif. Tooltip punya jalur fokus dan sentuhan. Uji toolbar DataTable tanpa mengulang migrasi tabel. 04C menyediakan editor bagi 08A, 13C/D.
- **UI-S5** · 05A–06A, 07B/C, 08A/B dan 10A/C memakai kontrol bersama untuk pengaturan, absensi, riwayat koreksi, izin, laporan dan rekap. Pertahankan kalender khusus, kamera dan nilai tanggal WIB.
- **UI-S6** · 11B–D, 12A–C, 13C/D, 14A dan 16A menggunakan filter dan overlay CRM. Sheet kanan desktop, layar penuh Detail/Aktivitas seluler. Uji drag gagal, fokus dan revisi tanpa menggandakan logika bisnis.
- **UI-S7** · 03C, 16B, 19B dan 20A/B menangani audit dan monitoring. 23B melepas adaptor hanya dengan bukti tanpa pemakai serta regresi visual dan aksesibilitas. Semua migrasi menggunakan breadcrumb tunggal, status memuat, kosong, gagal, coba lagi dan indikator data lama yang konsisten. Validasi per [matriks QA](TESTING_STRATEGY.md).

<a id="imp-03b-preflight"></a>

## IMP-03B · Checkpoint sebelum migrasi development

Pada penutupan IMP-03B ketiganya masih pending. [Konfirmasi manual pengguna pada IMP-04A](../PROGRESS.md#imp-04a) mencatat keberhasilan development untuk ketiga migrasi berurutan dalam batch 10, 11 dan 12. Produksi belum dikonfirmasi. Codex tidak mengakses kedua lingkungan tersebut. Operator deployment harus mencocokkan daftar ledger migrasi aktual dengan semua berkas secara manual. Hentikan jika urutan, versi atau objek berbeda. Bukti lokal tersedia di [checkpoint](../PROGRESS.md#imp-03b).

| Urutan dan berkas | Tujuan | Risiko utama |
|---|---|---|
| 1 · [2026_12_28_000001_protect_super_admin.php](../../backend/database/migrations/2026_12_28_000001_protect_super_admin.php) | Indeks ekspresi unik users_single_super_admin dan tiga trigger protect_super_admin_insert, protect_super_admin_update, protect_super_admin_delete | Duplikat, ejaan role atau SA nonaktif memerlukan pemeriksaan. DDL parsial dapat meninggalkan indeks tanpa trigger |
| 2 · [2026_12_29_000001_snapshot_audit_actor.php](../../backend/database/migrations/2026_12_29_000001_snapshot_audit_actor.php) | Lima kolom nullable actor_id, actor_name, actor_role, request_id dan outcome, indeks request_id, tanpa backfill | Lock dan ruang indeks pada log besar. Pembaca baru membutuhkan kolom. Down menghilangkan snapshot baru |
| 3 · [2026_12_30_000001_protect_historical_references.php](../../backend/database/migrations/2026_12_30_000001_protect_historical_references.php) | Lima FK pada empat tabel MySQL menjadi RESTRICT | Validasi ulang, salinan tabel, ruang sementara, metadata lock, perubahan perilaku DELETE dan commit implisit per ALTER |

### Inventaris relasi terdampak

Nama awal mengikuti pola tabel_kolom_foreign. Nama pengganti mengikuti protect_tabel_kolom. Tiap induk dirujuk melalui id. Tidak mengubah tipe, nullability, nilai ataupun aturan pembaruan efektif.

| Anak | Induk | DELETE lama | Alasan RESTRICT |
|---|---|---|---|
| employees.user_id | users | CASCADE | Pertahankan profil unik meskipun sudah diarsipkan |
| employees.division_id | divisions | SET NULL | Pertahankan relasi divisi yang diketahui. Nilai null lama tetap sah |
| attendances.employee_id | employees | CASCADE | Jaga absensi dan bukti termasuk baris tanpa koreksi |
| target_assignments.target_id | targets | CASCADE | Jaga penugasan termasuk anggota lama |
| activities.target_assignment_id | target_assignments | CASCADE | Pertahankan pekerjaan yang merujuk anggota. Aktivitas mandiri tetap boleh null |

FK attendance_corrections ke attendances, employees dan users sudah menolak penghapusan. Trigger protect_correction_update serta protect_correction_delete tetap aktif. FK komposit tugas, referensi laporan ke pengguna, penugasan ke karyawan dan aktor bisnis lain tetap. activity_logs.user_id tetap SET NULL dengan snapshot terpisah. CASCADE marketing_post_analyses ke daily_reports sebagai data turunan tidak dilalui penghapusan profil, evaluasi penghapusan langsung laporan pada modulnya. SQLite mempertahankan FK lama dan menolak DELETE induk lewat trigger BEFORE DELETE agar tidak membangun ulang tabel terkait. Pembuktian perubahan FK memakai MySQL.

### Gerbang manual

1. Pastikan target yang disetujui, MySQL 8 InnoDB dengan indeks fungsional (minimal 8.0.13 untuk fitur ini, diuji 8.4.13), hak ALTER, INDEX, REFERENCES, CREATE, DROP dan TRIGGER sesuai operasi, definer sah, pengaturan binary log dan foreign_key_checks aktif. Periksa ukuran tabel, ruang salin dan log, transaksi panjang serta waktu pemeliharaan. Hentikan penulis termasuk worker. Jangan mematikan FK atau trigger.
2. Buat backup konsisten termasuk schema, data, ledger, indeks, trigger dan berkas privat terkait. Simpan aman, cocokkan checksum dan latih pemulihan ke tujuan terpisah sebelum DDL. Jangan lanjut bila pemulihan belum terbukti.
3. Cocokkan SHOW CREATE TABLE, SHOW INDEX dan information_schema untuk seluruh FK, termasuk nama, tipe signed/unsigned, nullability, indeks berawalan kolom FK dan aturan DELETE/UPDATE. Periksa tabrakan nama baru, kolom snapshot dan trigger. Untuk users berisi data pastikan tepat satu super_admin kanonis aktif setelah cek LOWER(TRIM(role)). Periksa duplikasi user_id profil, pasangan employee_id/attendance_date, target_id/employee_id dan attendance_id/version. Periksa tiap FK dengan LEFT JOIN dan hitung hanya referensi non-null tanpa induk. Hitung pula koreksi yang employee_id atau tanggalnya berbeda dari absensi. Tahan konflik untuk investigasi tanpa cleanup maupun data rekaan.
4. Rekam jumlah, null, ID dan checksum terurut per rentang sebelum dan sesudah tiap langkah. Verifikasi ledger, indeks unik, FK dan trigger termasuk isi serta timing. Pertahankan nilai histori audit lama. Uji blokir DELETE induk, UPDATE/DELETE koreksi, arsip, sesi serta pembacaan audit hanya pada salinan QA sintetis. Buka penulis setelah seluruh pemeriksaan sesuai.
5. Bila terhenti, tahan penulis, catat DDL terakhir dan bandingkan ledger dengan objek aktual. Jangan jalankan rollback satu batch. Langkah 1 dan 2 tidak idempoten. Pulihkan backup terverifikasi pada tujuan terpisah atau siapkan perbaikan maju terulas sebelum mencoba lagi. Langkah 3 mengenali kombinasi FK lama dan pengganti yang tepat, sehingga bisa dilanjutkan setelah preflight ulang jika belum tercatat selesai. Skema tak dikenal wajib direkonsiliasi dahulu. Down 03B membuka kembali cascade dan SET NULL, tidak mengembalikan data hilang. Utamakan mempertahankan proteksi bila kode dikembalikan. Aktivasi hasil pemulihan tetap manual.

### Indeks implisit

Pada latihan MySQL, indeks pendukung otomatis seperti employees_division_id_foreign dan activities_target_assignment_id_foreign dapat berganti nama mengikuti FK protect_*. Cocokkan urutan kolom, tipe, primary dan unique, termasuk jumlah indeks. Jangan samakan perubahan definisi dengan perubahan nama. Tidak ditemukan rujukan literal nama lama di app, database atau tests sebelum penambahan tes. Periksa hint indeks dan skrip eksternal secara manual.
