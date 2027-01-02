# Basis data

Gunakan [skema terdokumentasi](../DATABASE.md) bersama [migrasi](../../backend/database/migrations/). Periksa foreign key dan data historis sebelum mengubah relasi akun.

## IMP-01B · Proteksi users

[Migrasi tambahan](../../backend/database/migrations/2026_12_28_000001_protect_super_admin.php) membuat indeks ekspresi unik users_single_super_admin serta tiga trigger protect_super_admin_insert, protect_super_admin_update dan protect_super_admin_delete. Tanpa perubahan kolom atau backfill. Indeks membatasi jumlah maksimum. Seeder menyediakan akun awal. Pada users berisi data, migrasi berhenti bila jumlah SA setelah normalisasi bukan satu atau nilainya tidak kanonis. Pulihkan SA nonaktif yang sah melalui prosedur terotorisasi, jangan membuat pengganti otomatis.

Sebelum migrasi manual, bekukan penulisan akun, cocokkan jumlah dan status SA, hak trigger dan dukungan indeks ekspresi MySQL 8, serta siapkan salinan pemulihan. Verifikasi indeks dan ketiga trigger sebelum membuka penulisan. Jika DDL parsial, pertahankan pembekuan dan rekonsiliasi objek terpasang karena DDL MySQL dapat commit terpisah. Rollback melepas pengaman SQL. Jangan membuka penulisan tanpa proteksi pengganti. [Hasil latihan](../PROGRESS.md#imp-01b-lifecycle).

## IMP-03A · activity_logs

Terapkan 2026_12_29_000001_snapshot_audit_actor secara manual sebelum memakai kode baru, setelah prasyarat IMP-01B. actor_id independen tanpa FK, actor_name, actor_role, outcome dan request_id berindeks untuk korelasi permintaan. Semua nullable tanpa backfill. FK user_id tetap SET NULL saat akun dihapus. Kolom snapshot bertahan. Bandingkan jumlah dan ID lama sebelum dan sesudah. Untuk rollback aplikasi pertahankan kolom agar snapshot tidak hilang. Model menolak edit dan hapus biasa. SQL langsung berada di luar proteksi model.

## IMP-03B · Referensi historis

[Daftar FK dan preflight](../development/MIGRATION_STRATEGY.md#imp-03b-preflight) menggantikan aturan DELETE lama untuk lima relasi MySQL. Pembatasan berlaku juga pada profil arsip dan induk dengan satu anak. Trigger koreksi tetap independen. SQLite memakai penolakan DELETE induk. Tidak ada backfill atau perubahan struktur snapshot.
