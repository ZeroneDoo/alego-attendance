# Data CRM · Usulan untuk MySQL 8

## Baseline dari migrasi dan model

Migrasi 2026_11_03_100534–100536 dan dokumentasi DATABASE utama menunjukkan tiga struktur yang bisa digunakan kembali. Tidak ada inspeksi isi database.

- `targets` menyimpan title, description opsional, target_value desimal, unit, start_date, end_date, created_by → users. Target::creator dan assignments dapat dipertahankan. Nilai, unit dan kedua tanggal saat ini wajib.
- `target_assignments` menghubungkan target_id dan employee_id secara unik, status default assigned. TargetAssignment memiliki relasi target, employee dan activities. Gunakan sebagai keanggotaan logis target_members, tanpa tabel kedua.
- `activities` mewajibkan target_assignment_id, title dan activity_date, dengan description opsional dan result_value default 0. Activity::assignment mengarah ke keanggotaan. Jalur Target → assignment → Activity memiliki cascade delete. Jangan gunakan destroy untuk arsip.
- Pertahankan User, Employee, Division dan activity_logs. Log teknis terpisah dari interaksi bisnis.

## Implementasi 5.1

`2026_12_23_000001_create_customer_tables.php` menambahkan customer_categories (name dan name_key unik, description opsional) serta customers (code PLG- dan ULID unik, name, name_key berindeks, category_id wajib, status manual, created_by). Kedua tabel memiliki id, timestamps, archived_at dan archived_by. FK kategori dan pengguna memakai RESTRICT. Indeks gabungan archived_at/status/id mendukung daftar.

Kolom opsional pelanggan meliputi logo_path privat, pic, whatsapp berindeks, email, instagram, tiktok, facebook, website, province, city, address, maps_url, source dan notes. Nama pembanding memakai huruf kecil dan spasi diringkas. Nomor lokal 08 atau 8 diseragamkan ke 628, nomor internasional disimpan sebagai digit. Kode dan identitas pembuat tidak dapat dikirim klien.

Seeder terpisah CustomerCategorySeeder dapat dipanggil ulang setelah migrasi tanpa menimpa atau memulihkan kategori bernama sama. Penyimpanan logo memakai disk local privat, JPEG/PNG/WebP hingga 5 MiB. Berkas lama dibersihkan setelah transaksi berhasil. Audit hanya menyimpan kejadian dan referensi objek.

## Implementasi 5.2

Migrasi maju `2026_12_25_000001_extend_targets_for_crm.php` mempertahankan ID, nilai, unit, tanggal dan assignment. Kolom target_value, unit dan end_date menerima null. start_date tetap wajib, dengan default hari ini WIB pada pembuatan lewat API. Kode unik wajib berupa TGT- diikuti ID untuk baris lama atau ULID untuk baris baru.

- target_categories menyimpan name, name_key unik setelah normalisasi, icon, color, timestamps, archived_at dan archived_by.
- targets mendapat customer_id dan category_id opsional dengan FK RESTRICT, priority default normal, cover_path privat, revision mulai 1, archived_at dan archived_by. Indeks (archived_at,priority,id). Status dan progres CRM dihitung di server.
- target_assignments tetap unik per (target_id,employee_id). Tambahan added_by, removed_at, removed_by dan indeks (employee_id,removed_at,target_id). Baris tanpa removed_at dianggap anggota. Penambahan ulang menggunakan ID yang sama, sementara audit menyimpan perubahan ID anggota. Status lama tidak ditimpa.

Periksa backup dan status assignment lama sebelum migrasi MySQL. FK cascade lama tetap ada sehingga penghapusan langsung Target berbahaya. API hanya menyediakan arsip. Migrasi down sengaja ditolak karena data baru bisa tidak memenuhi skema lama.

## Implementasi 5.3A dan 5.4A

Migrasi maju 2026_12_26_000001_create_crm_tasks memerlukan skema 5.2. Empat tabel pertama di bawah sudah diimplementasikan dengan FK RESTRICT. Tanda ? berarti nullable. activities.task_id opsional merujuk ke tasks.id dan tidak mengubah Activity lama. Activity aktif harus cocok dengan Target tugas melalui target_id atau penugasan lama.

| Tabel | Kolom dan relasi | Batasan dan indeks |
|---|---|---|
| tasks | code unik TSK- diikuti ID minimal empat digit, target_id, parent_id?, title, description?, status, priority, start_date?, due_date?, position, created_by, completed_at?, completed_by?, deleted_at?, deleted_by?, deletion_batch?, timestamps | ENUM status dan prioritas. UNIQUE(target_id,id), FK (target_id,parent_id) → tasks. Indeks (target_id,parent_id,status,position,id), (target_id,deleted_at) dan UUID batch penghapusan |
| task_assignees | target_id, task_id, employee_id, assigned_by, assigned_at | PK (task_id,employee_id). FK komposit ke tasks dan target_assignments melalui pasangan Target |
| labels | target_id, name, name_key, color, created_by, timestamps | Unik (target_id,name_key) dan (target_id,id), warna #RRGGBB |
| task_labels | target_id, task_id, label_id | PK (task_id,label_id), FK komposit ke Task dan label pada Target sama |
| activities | target_assignment_id menjadi opsional, target_id?, customer_id?, task_id?, type, activity_time, outcome?, follow_up_notes?, follow_up_date?, created_by, updated_by, deleted_by?, deleted_at? | FK komposit (target_id,task_id) ke tasks. Indeks setiap konteks dengan deleted_at, activity_date dan id |
| activity_attachments | activity_id, path unik, mime, size, uploaded_by, timestamps | FK RESTRICT ke activities dan users. Disk local privat, nama acak |

Migrasi maju 2026_12_27_000001_extend_crm_activities memerlukan 5.3A. Kolom baru nullable demi data lama. Penulis lama ditelusuri lewat penugasan, tanpa mengarang jam atau jenis. Customer langsung memakai customer_id. Untuk Target dan tugas, Customer mengikuti relasi Target saat dibaca. Tidak ada salinan interaksi. FK lama penugasan tetap berlaku, jangan menghapus fisik penugasan. Lampiran yang dilepas secara eksplisit dibersihkan setelah commit.

~~~mermaid
erDiagram
  USERS ||--o| EMPLOYEES : profil
  DIVISIONS o|--o{ EMPLOYEES : divisi
  USERS ||--o{ TARGETS : membuat
  CUSTOMERS o|--o{ TARGETS : terkait
  TARGETS ||--o{ TARGET_ASSIGNMENTS : memiliki
  EMPLOYEES ||--o{ TARGET_ASSIGNMENTS : bergabung
  TARGETS ||--o{ TASKS : memuat
  TASKS o|--o{ TASKS : induk
  TASKS ||--o{ TASK_ASSIGNEES : ditugaskan
  TARGET_ASSIGNMENTS ||--o{ TASK_ASSIGNEES : menerima
  TARGETS ||--o{ LABELS : menyediakan
  TASKS ||--o{ TASK_LABELS : memakai
  LABELS ||--o{ TASK_LABELS : menandai
  TARGET_ASSIGNMENTS ||--o{ ACTIVITIES : mencatat
  TARGETS ||--o{ ACTIVITIES : memuat
  TASKS o|--o{ ACTIVITIES : bukti
  ACTIVITIES ||--o{ ACTIVITY_ATTACHMENTS : menyimpan
~~~

## Transisi aman

1. Sebelum migrasi, verifikasi DDL nyata, makna status, jumlah data, pemilik dan referensi yatim. Cadangkan dan uji pemulihan terisolasi. Putuskan pemetaan Target kuantitatif. Jangan menampilkan Target lama sebagai CRM kosong.
2. Tambah struktur kompatibel dahulu. Isi target_id lama melalui assignment tervalidasi. Penugasan tidak membuktikan siapa penulis. Biarkan created_by historis kosong jika tidak terbukti dan wajibkan untuk penulisan baru. Jangan membuat Task atau menyimpulkan penyelesaian dari result_value.
3. Bandingkan ID, hitungan dan relasi. Wajibkan target_id setelah rekonsiliasi. Ganti FK cascade secara terencana dengan RESTRICT sebelum membuka mutasi CRM. Jangan hapus kolom lama. Jika penulis administratif tanpa assignment disetujui, evaluasi nullable assignment dan sesuaikan ERD.
4. Saat rollback, hentikan penulisan CRM, pertahankan data baru dan pastikan pembaca lama menerima null. Jangan menjalankan rollback yang menghapus riwayat atau mengaktifkan kembali destroy lama. [Transaksi](ARCHITECTURE.md).
