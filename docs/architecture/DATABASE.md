# Basis data

Gunakan [skema terdokumentasi](../DATABASE.md) bersama [migrasi](../../backend/database/migrations/). Periksa foreign key dan data historis sebelum mengubah relasi akun.

## IMP-01B · Proteksi users

[Migrasi tambahan](../../backend/database/migrations/2026_12_28_000001_protect_super_admin.php) membuat indeks ekspresi unik users_single_super_admin serta tiga trigger protect_super_admin_insert, protect_super_admin_update dan protect_super_admin_delete. Tanpa perubahan kolom atau backfill. Indeks membatasi jumlah maksimum. Seeder menyediakan akun awal. Pada users berisi data, migrasi berhenti bila jumlah SA setelah normalisasi bukan satu atau nilainya tidak kanonis. Pulihkan SA nonaktif yang sah melalui prosedur terotorisasi, jangan membuat pengganti otomatis.

Sebelum migrasi manual, bekukan penulisan akun, cocokkan jumlah dan status SA, hak trigger dan dukungan indeks ekspresi MySQL 8, serta siapkan salinan pemulihan. Verifikasi indeks dan ketiga trigger sebelum membuka penulisan. Jika DDL parsial, pertahankan pembekuan dan rekonsiliasi objek terpasang karena DDL MySQL dapat commit terpisah. Rollback melepas pengaman SQL. Jangan membuka penulisan tanpa proteksi pengganti. [Hasil latihan](../PROGRESS.md#imp-01b-lifecycle).
