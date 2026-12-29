# Kontrak CRM yang diusulkan

Laravel memakai prefiks `/api`, Next.js memakai `/api/bff` dengan handler eksplisit per jalur dan metode.

## Kontrak aktif dalam kode 5.1

| Jalur | Metode dan kontrak |
|---|---|
| /customers | GET search (kode, nama, PIC atau WhatsApp), category_id, status, source, archived=0/1, page. data.summary menghitung seluruh hasil filter per status dan total, status kosong dapat tidak muncul. data.records paginator 10 baris. POST membuat |
| /customers/{id} | GET detail dengan category, creator, has_logo. PUT mengubah |
| /customers/{id}/logo | GET gambar privat, tanpa cache |
| /customer-categories | GET daftar berdasarkan nama, termasuk arsip bagi pengelola. POST name wajib unik dan description opsional |
| /customer-categories/{id} | PUT name dan description |
| /customers/{id}/archive, /customers/{id}/restore | POST JSON kosong sesuai [izin](BUSINESS_RULES.md) |
| /customer-categories/{id}/archive, /customer-categories/{id}/restore | POST JSON kosong khusus pengelola |

Pelanggan memakai JSON atau multipart dengan name, category_id dan status (default prospect). Bidang opsional mengikuti [skema](DATABASE.md), unggahan memakai logo. PUT multipart diteruskan BFF sebagai POST dengan _method=PUT. Tautan HTTPS, domain sosial dan Maps divalidasi tanpa permintaan eksternal. Sumber yang diterima meliputi Instagram, WhatsApp, TikTok, Website, Referral, Kunjungan Langsung, Event dan Lainnya.

Envelope success, message dan data. Peringatan 200 data.duplicates berisi maksimal 10 kecocokan id, code, name tanpa mutasi. Kirim ulang dengan confirm_duplicate=1 setelah konfirmasi eksplisit. Berhasil menghasilkan data.id (201 saat membuat, 200 saat mengubah). Validasi 422, akses terlarang 403, arsip di luar cakupan 404, edit arsip 409. Tidak ada DELETE.

## Kontrak aktif dalam kode 5.2

Prefiks Laravel dan BFF sama seperti 5.1. Antarmuka berada di /crm/targets, /crm/targets/{id} dan /target-categories. Izin mengikuti [aturan bisnis](BUSINESS_RULES.md).

| Jalur relatif | Metode dan isi |
|---|---|
| /targets | GET paginator 12 baris, page, search (judul, kode atau nama pelanggan), category_id, employee_id, status, priority, archived 0/1. POST membuat Target |
| /targets/{id} | GET detail dan anggota aktif. PUT menyimpan Target termasuk perubahan anggota |
| /targets/{id}/cover | GET gambar privat, no-store, lingkup sama seperti detail |
| /targets/{id}/archive, /targets/{id}/restore | POST JSON berisi revision |
| /target-members | GET kandidat Employee aktif dengan profil lengkap lintas divisi, search, page. 15 per halaman, hanya id Employee, name, code dan division |
| /target-categories | GET daftar termasuk arsip bagi pengelola. POST name unik, color #RRGGBB, icon salah satu Target, Briefcase, Building2, CalendarDays, Flag, Users, Star, Tag |
| /target-categories/{id} | PUT name, color, icon |
| /target-categories/{id}/archive, /target-categories/{id}/restore | POST JSON kosong, pengelola saja |

Masukan Target berupa JSON atau multipart. title wajib, description, customer_id, category_id dan end_date opsional. start_date dan end_date memakai YYYY-MM-DD. priority menerima urgent, high, normal atau low. cover JPEG/PNG/WebP maksimal 5 MiB. BFF meneruskan PUT multipart melalui POST dengan _method=PUT. employee_ids berupa array ID unik atau array JSON dalam multipart. Jika dikirim, gantikan daftar aktif secara atomik. Jika dihilangkan saat edit, pertahankan daftar lama. Pembuat Employee selalu masuk pada pembuatan.

POST pembuatan mengembalikan 201. PUT Target wajib menyertakan revision seperti aksi arsip. Konflik revisi 409, input tidak valid 422, aksi terlarang 403 dan Target di luar lingkup 404. Penyimpanan mengembalikan data.id dan data.revision. Respons baca menyertakan creator, members, customer, category, status, progress_percent, has_cover dan revision tanpa lokasi berkas. Tidak ada DELETE Target. Rute Activity lama dibatasi agar tidak membuka Target di luar keanggotaan.

## Laravel dan BFF 5.3A–5.3C

Rute relatif terhadap `/api/targets/{target}`. BFF eksplisit memakai jalur yang sama di bawah `/api/bff/targets/{target}`. Kirim JSON termasuk untuk DELETE. UI membaca ulang daftar setelah mutasi, termasuk saat konflik 409. Baca memerlukan keanggotaan aktif atau peran Admin/Super Admin. Setiap mutasi menyertakan revision Target terakhir, termasuk DELETE. Ambil revision dari respons baca dan gunakan hasil mutasi untuk penulisan berikutnya.

| Jalur | Kontrak |
|---|---|
| GET /tasks, /trash | page, 30 baris per halaman, daftar datar termasuk anak dengan parent_id. Respons data.records dan data.revision. Setiap baris dan detail memuat activities_count serta attachments_count untuk aktivitas aktif yang dapat diakses pada tugas itu sendiri, tanpa menjumlahkan aktivitas anak. |
| GET /tasks/{task}, /trash/{task} | data.task dengan assignees, labels dan activities pada tugas tersebut. Tugas aktif memuat children_total dan children_completed (anak langsung di luar Sampah), progress_percent, has_activity, missing_activity dan completion_eligible |
| GET /labels, POST /labels | Daftar label Target termasuk created_by atau buat dengan name dan color #RRGGBB |
| PATCH /labels/{label} | revision, name (1–100 karakter), color (#RRGGBB). Nama unik per Target setelah normalisasi. Pembuat label atau Target yang masih anggota, Admin dan Super Admin dapat mengubah atau menghapus definisi. |
| DELETE /labels/{label} | JSON berisi revision. Lepas relasi termasuk di Sampah lalu hapus definisi. Tugas dan audit tetap tersimpan. Seperti PATCH, Target arsip atau revisi usang menghasilkan 409, label lintas Target 404. |
| POST /tasks | title wajib. description, priority, start_date, due_date, parent_id, assignee_ids dan label_ids opsional. Awal todo dan prioritas normal |
| PATCH /tasks/{task} | Sebagian bidang pembuatan selain parent_id. Tanggal YYYY-MM-DD, nilai null menghapus tanggal. Array mengganti relasi terkait |
| POST /tasks/{task}/assign | assignee_ids berupa array ID Employee unik dalam Target. Array kosong melepas semua |
| POST /tasks/{task}/move | status wajib. before_id menyisipkan sebelum tetangga kanan, after_id setelah tetangga kiri. Bila keduanya dikirim harus bersebelahan. Tanpa tetangga pindah ke akhir |
| POST /tasks/{task}/hierarchy | parent_id wajib, null untuk menjadi utama, ID utama untuk menjadi anak |
| POST /tasks/{task}/duplicate | Duplikasi dalam Target sama |
| DELETE /tasks/{task} | Pindahkan ke Sampah, termasuk anak aktif |
| POST /tasks/{task}/restore | Pulihkan dari Sampah sesuai batch asal |

Respons mutasi memuat id dan revision. Mutasi tugas juga mengembalikan target (status dan progress_percent), automatic (perubahan status turunan) dan warnings. Tenggat melampaui Target diizinkan dan ditandai deadline_warning saat baca. Pembuatan/duplikasi 201, perubahan 200. Konflik revisi, tetangga dan arsip 409. Validasi atau syarat penyelesaian gagal 422. Akses di luar Target 404, izin aksi ditolak 403. Tidak tersedia hapus permanen, operasi massal atau perpindahan lintas Target.

## Activity 5.4A–B · Laravel dan BFF

Awalan `/api`, autentikasi dan akses operasional wajib. Seluruh koleksi berikut menyediakan GET dan POST.

| Koleksi | Lingkup |
|---|---|
| /activities | Semua yang dapat dibaca. POST wajib menentukan konteks melalui customer_id, target_id atau task_id |
| /customers/{customer}/activities | Langsung dan melalui Target yang dapat dilihat, disaring sebelum paginasi |
| /targets/{target}/activities | Langsung maupun melalui tugas dan subtugas |
| /targets/{target}/tasks/{task}/activities | Hanya tugas atau subtugas tersebut |

GET menerima page, per_page (1–50, bawaan 15), from dan to inklusif YYYY-MM-DD, type dan created_by. Respons data.data, data.total, current_page dan last_page dalam paginator Laravel. Urutan tanggal, jam, lalu ID menurun. Hasil memuat creator (name dan avatar bila tersedia), read_only untuk arsip dan Sampah, ID konteks efektif, penulis, editor, revision Target, waktu pencatatan, follow_up_status (upcoming, due_today, overdue atau null) dan attachments berisi id, mime, size.

POST wajib title (maksimum 255), description, activity_date YYYY-MM-DD, activity_time HH:mm WIB dan type (phone, whatsapp, email, meeting, visit, follow_up, task_work, note, other). Opsional outcome, follow_up_notes, follow_up_date, attachments[] dan complete_task (boolean atau 1/0). Batas tiap teks panjang 10.000 karakter. Relasi dari URL dan isi harus konsisten. Semua mutasi terkait Target memerlukan revision saat ini. Penyelesaian memakai izin status terpisah dan transaksi yang sama.

5.5B.2 — Pada POST /targets/{target}/tasks/{task}/activities dengan complete_task=1, before_id dan after_id opsional memakai aturan tetangga endpoint move di kelompok completed yang sama. Konflik revisi atau tetangga (409) membatalkan aktivitas dan perpindahan sekaligus. Subtugas belum selesai (422) menghalangi penyelesaian. Untuk membuka kembali induk yang otomatis selesai, buka kembali subtugas terlebih dahulu.

- GET /activities/{id} untuk detail. PATCH atau PUT untuk perubahan sebagian tanpa memindah konteks. Untuk multipart gunakan POST dengan _method=PATCH. remove_attachment_ids[] hanya menerima ID milik Activity tersebut.
- DELETE /activities/{id} mengarsipkan tanpa menghapus berkas. Tidak ada pemulihan atau penghapusan permanen melalui API.
- GET /activities/{id}/attachments/{attachment} mengunduh dari penyimpanan privat, preview=1 untuk tampilan inline. Akses mengikuti Activity aktif. Maksimum lima berkas setelah perubahan, masing-masing 5 MiB JPEG, PNG, WebP atau PDF.
- Respons tulis 201 saat membuat, selain itu 200. data.activity_id selalu ada. Mutasi Target juga mengembalikan revision, automatic dan target (status, progress_percent). Izin salah 403, di luar cakupan 404, revisi usang atau Target arsip 409, validasi 422. BFF memakai jalur yang sama dengan awalan /api/bff. PATCH multipart diteruskan sebagai POST dengan _method=PATCH. DELETE memakai JSON. Lampiran dialirkan dengan private, no-store.

## Semantik usulan fase berikutnya

- Daftar memakai page, per_page terbatas dan search. Daftar Task mendukung status, assignee_id, label_id dan sort dari allowlist. Paginasi pada Task utama, muat anak bersama induk. Urutan manual memakai tetangga global. Total dan progres Target dihitung dari seluruh populasi aktif walau halaman difilter.
- Detail Target mengembalikan revision, progress_percent, member_count dan izin tampilan. Task menyertakan parent_id, position, status, priority, assignees, labels, children_completed, children_total, has_activity dan can_complete. Jangan membocorkan informasi Target lain.
- Semua penulisan terhadap Target yang sudah ada membawa revision, termasuk Activity dan anggota. Server menentukan aktor, status otomatis dan posisi. Balas dengan revisi baru, ID terdampak, status efektif dan progres. Jangan menerima created_by, progress_percent atau path dari klien.
- 401 sesi tidak berlaku, 403 aksi terlarang, 404 objek di luar cakupan, 409 revisi usang, 422 input atau syarat bisnis tidak terpenuhi. Kembalikan alasan aman dalam Bahasa Indonesia. Aktivitas langsung di Target tidak memenuhi syarat Task.

### 5.6A — Analitik CRM

Semua rute GET di bawah `/api/crm/analytics` memakai Sanctum. Admin dan Super Admin memperoleh statistik perusahaan. Employee hanya untuk Target yang diikuti, tugas yang ditugaskan kepadanya dan Aktivitas miliknya. Operator ditolak. Tidak ada BFF pada tahap ini.

- Parameter `period` menerima today, last_7_days, last_30_days, this_month (default), last_month, this_year atau custom. Dua preset bergulir mencakup hari ini. Kalender bulan dan tahun mencakup periode penuh. Custom memerlukan `start_date` dan `end_date` YYYY-MM-DD inklusif WIB, urut naik atau sama.
- Filter opsional `division_id`, `employee_id`, `target_id`, `target_category_id` beririsan. Employee tidak boleh memilih karyawan atau divisi lain. Target di luar akses atau tidak ditemukan memberi 404, izin tidak sesuai 403, validasi gagal 422.
- Envelope Api standar. `data` selalu memuat today, period, start_date, end_date. Daftar memakai `data.records` paginator Laravel (data, current_page, last_page, total, per_page), page mulai 1 dan per_page 1–50, default 15.

| Rute | Isi tambahan data |
|---|---|
| overview | active_targets, active_customers (admin saja), tasks.{total,completed,in_progress,pending,overdue,completion_percentage}, activities, pending_follow_ups, overdue_follow_ups |
| trends | bucket day (≤31 hari), week (32–93 hari, tujuh hari sejak awal rentang) atau month (bulan kalender). buckets[] berisi start, end, activities, completed. Urut naik, tepi dipotong sesuai periode, tanpa kejadian bernilai 0. |
| targets | records berisi id, code, title, end_date, progress_percent, status. Progres seluruh Target. |
| customers | Admin saja. categories[] berisi id, name, total pelanggan aktif unik. |
| productivity | Admin saja. records berisi employee_id, name, avatar (nama file saja atau null), division dan semua pilihan sort numerik. sort menerima name, assigned, completed (default), overdue, activities, completion_percentage. direction asc atau desc (default), lalu employee_id naik. |
| upcoming | kind tasks (default), overdue_tasks, targets, follow_ups atau overdue_follow_ups. records Target sama seperti targets. Tugas berisi id, target_id, code, title, due_date, status. Follow-up memakai bentuk activities. Urut tanggal lalu ID naik. |
| activities | records berisi id, title, type, target_id, customer_id, task_id, activity_date, activity_time, follow_up_date. Urut tanggal, waktu lalu ID terbaru. ID konteks yang tidak tercatat langsung dapat null. |

**Makna waktu.** Periode berlaku pada jumlah Aktivitas, daftar terbaru dan kedua tren. Aktivitas memakai activity_date. Tren tugas memakai completed_at WIB, mulai pukul 00.00 sampai sebelum 00.00 sehari setelah tanggal akhir. Hanya tugas utama aktif yang masih selesai dan memiliki waktu penyelesaian. Pembukaan kembali, penghapusan dan arsip dapat mengubah tren. Tidak ada rekonstruksi dari updated_at.

Indikator lain adalah kondisi saat permintaan. Target aktif berarti tidak diarsipkan, termasuk yang selesai. Pelanggan aktif berarti status active dan tidak diarsipkan. Pending tugas berarti todo. Persentase = 100 × completed / total tugas utama, dua desimal, null bila nol penyebut. Tenggat dekat mulai hari ini sampai H+3 inklusif, lewat bila sebelum hari ini. Follow-up tidak memiliki penanda selesai. pending_follow_ups menghitung semua tanggal yang masih tercatat pada konteks operasional, termasuk overdue_follow_ups.
