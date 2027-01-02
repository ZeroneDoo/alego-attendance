# Serah terima sesi

[CURRENT_PHASE](CURRENT_PHASE.md) satu-satunya posisi aktif. Dokumen ini prosedur. Simpan catatan pindah sesi pada [checkpoint](CHECKPOINT_TEMPLATE.md) di PROGRESS dan tautkan dari posisi itu.

- Saat token menipis atau konteks hampir habis, hentikan pada batas aman. Catat subfase persis, tindakan terakhir selesai, sisa, berkas diperiksa dan diubah, tes dijalankan, kegagalan, keputusan terbuka, langkah berizin berikut dan referensi checkpoint. Jangan menandai selesai karena sesi terputus.
- Jika terputus mendadak, konteks diganti atau percakapan baru dimulai, periksa instruksi dan posisi, baca catatan tersebut lalu cocokkan branch, HEAD, status, diff, staged dan berkas baru. Pastikan hasil sebelumnya masih ada. Jika berbeda, telusuri perubahan relevan, pertahankan pekerjaan pengguna dan rekonstruksi dari bukti. Lanjut hanya pada langkah pertama yang belum selesai dan masih diizinkan.
- Jika QA manual tersisa, simpan capaian IMPLEMENTED dan status fase PENDING_QA serta perangkat dan uji tersisa. Bila prasyarat keras gagal, catat BLOCKED dan bukti pembuka. Pekerjaan independen hanya setelah diminta dan dependensi memungkinkan. Pertahankan checkpoint lama saat mengganti posisi aktif.
- Saat selesai, arsipkan hasil dalam progres, sinkronkan jejak dan sebutkan satu usulan selanjutnya. Jangan memulai atau mengaktifkan fase tersebut otomatis.

## Referensi pemulihan IMP-02A

[Rekonstruksi](../PROGRESS.md#imp-02a-recovery) dan [hasil akhir](../PROGRESS.md#imp-02a-final) memisahkan bukti sebelum dan setelah sesi terputus. Untuk regresi SQLite yang memakai Tests\TestCase, tetapkan ALEGO_TEST_SQLITE=1 hanya di proses uji dan aktifkan pdo_sqlite. Pastikan tidak ada override MySQL atau QA53. Periksa setup kelas turunan sebelum menjalankan tes lain.

## Referensi IMP-03A

[Checkpoint A–F](../PROGRESS.md#imp-03a-a). Pertahankan snapshot tanpa backfill dan migrasi aditif. Jalankan kedua tes konkurensi Google pada schema kosong berbeda. Informasi klien mengikuti request yang diterima Laravel dan dapat mewakili proksi. QA browser serta migrasi aktual tertunda.

## Referensi IMP-02B

[Checkpoint A–F](../PROGRESS.md#imp-02b). Migrasi manual development dan production masih tertunda berdasarkan dokumen dan berkas 2026_12_28_000001_protect_super_admin.php serta 2026_12_29_000001_snapshot_audit_actor.php. Tidak memeriksa DB aktual. Tidak ada migrasi 02B. Uji browser dua perangkat dan kanal tetap terbuka. Utang fixture IMP-03A users_single_super_admin masih berlaku. Gunakan schema kosong terpisah untuk concurrent_binding_and_lifecycle_mysql dan hybrid_employee_identity_race_mysql. Sebelum IMP-23A siapkan isolasi per skenario untuk suite gabungan dan buktikan ulang paralel.

## Referensi IMP-03B

[Checkpoint A–F](../PROGRESS.md#imp-03b) dan [gerbang tiga migrasi](MIGRATION_STRATEGY.md#imp-03b-preflight). Jangan menyimpulkan kondisi DB aktual dari rehearsal. Gunakan IdentityEnvironment untuk AttendanceTest dan worker dengan UUID schema MySQL khusus. Nama indeks implisit dapat berubah. Dua tes Google tetap membutuhkan schema terpisah. Belum ada izin migrasi development atau production.

## Referensi IMP-04A

[Checkpoint](../PROGRESS.md#imp-04a) dan [QA Safari](QA_CHECKLIST.md#imp-04a-iphone). Perlu bukti macOS dan iPhone fisik untuk menutup masalah interaksi. Jika gagal, lanjutkan 04A dari hit-test lapisan teratas. Pengguna melaporkan migrasi development batch 10–12 dan QA-01 hingga QA-05 lulus. Abaikan status pending development terdahulu. Produksi belum dikonfirmasi. Tetap gunakan schema terpisah untuk dua fixture konkurensi Google.

## IMP-04A.1 · Handoff

[Checkpoint Windows](../PROGRESS.md#imp-04a1) menggantikan status PENDING_QA lokal. Instalasi Playwright sementara di TEMP/alego-imp04a1-91ab7. [Panduan pengujian](QA_CHECKLIST.md#imp-04a1-playwright) mencakup reproduksi dan cakupan. Safari fisik belum diuji dan tetap terdaftar untuk rilis. Tidak menghalangi pekerjaan independen.
