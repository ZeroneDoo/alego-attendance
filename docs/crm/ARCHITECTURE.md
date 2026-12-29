# Arsitektur CRM · Rekomendasi

## Backend aktif dalam kode 5.3A

TaskController menggunakan TaskRequest, ManageTasks dan TaskRepository melalui interface. Kunci baris Target dan revision dipakai bersama perubahan anggota. Status, posisi, efek otomatis, audit dan revisi disimpan dalam transaksi yang sama. GetTargetProgressUseCase menghitung dari tugas aktif yang dimuat per kumpulan Target, tanpa kolom persentase tersimpan. Daftar tugas mengambil penerima dan label secara eager loading.

Activity lama dengan task_id kosong tidak dapat menjadi bukti. Perubahan dan penghapusan melalui jalur lama ditolak untuk Activity yang sudah ditautkan. Belum ada jalur penulisan bukti CRM. Pada 5.4, validasi kepemilikan, assignment dan Target sebelum menulis. Panggil ManageTasks::reconcile dengan ID induk terkait di dalam transaksi yang memegang kunci Target, termasuk bila bukti masuk setelah anak terakhir selesai. Audit perubahan status dan naikkan revisi. BFF dan interaksi antarmuka berikut masih direncanakan.

## Batas tanggung jawab

- Laravel tetap menjadi otoritas. Gunakan middleware role, policy per objek, Form Request dengan allowlist, controller tipis, Use Case transaksional serta Repository Interface dan implementasi. Model lama memakai guarded id sehingga input mentah tidak boleh diteruskan ke create atau update. Gunakan ulang relasi [baseline](DATABASE.md).
- Buat Target dan keanggotaan otomatis pembuat Employee secara atomik. Periksa akun aktif, profil lengkap, arsip, keanggotaan efektif, lalu semua ID terkait di dalam transaksi. Terapkan cakupan sebelum pencarian, agregasi, unduhan dan ekspor. Jangan mengandalkan pembatasan sidebar.
- Satu perhitungan Laravel atas Task utama dan agregat anak melayani detail, daftar, dashboard dan ekspor. Kelompokkan anak per parent dan Activity per cabang sebelum menggabungkan assignee atau label agar jumlah tidak berlipat. Jangan simpan persentase manual. Aturan ada di [BUSINESS_RULES](BUSINESS_RULES.md).
- Catat perubahan dan efek otomatis memakai ActivityLogService dalam transaksi yang sama. Gagal audit berarti rollback. Simpan aktor, ID dan jenis perubahan. Jangan masukkan catatan Customer, konten Activity, berkas atau kontak ke audit teknis Operator. Riwayat bisnis tetap pada data privat.
- Gunakan mekanisme lampiran privat izin. Validasi MIME, isi, ukuran dan jumlah yang disepakati. Buat nama acak. Bersihkan unggahan baru bila transaksi gagal. Periksa hak baca setiap permintaan streaming dan gunakan private, no-store. Jangan menyajikan path asli.
- Pertahankan NextAuth, Sanctum, sesi server dan pemeriksaan origin BFF. Ikuti data/types, services, repositories dan presentation/hooks. Kunci TanStack Query memuat accountId, role, targetId dan parameter kanonik. List dan Board menggunakan kueri Task yang sama tanpa view dalam kunci. Hapus cache lingkup lama saat logout, ganti akun atau kehilangan akses.

## Urutan bersama dan konflik

Usulkan dnd-kit setelah persetujuan dependensi 5.5. Gunakan satu konteks interaksi per tampilan, satu area drop per status walau kosong, dan daftar sortable per kelompok. ID stabil untuk grup dan Task. Pindahkan Task utama bersama cabangnya. Subtask tetap pada parent dan hanya dapat diurutkan di antara saudara dalam status sama atau berpindah status pada parent yang sama. Jangan menerima parent_id pada move.

1. Simpan posisi integer per (target_id, parent_id, status) berjarak 1024. Urutkan position lalu id. Gunakan titik tengah integer untuk sisipan, ±1024 di tepi, 1024 untuk grup kosong. Dibanding nomor rapat, cara ini mengurangi penulisan ulang tanpa memakai pecahan.
2. Kunci baris Target terlebih dahulu, lalu Task terkait menurut ID konsisten pada setiap mutasi, termasuk perubahan keanggotaan, Activity dan hierarki. Cek ulang izin, revision serta tetangga setelah mengeluarkan kartu yang dipindah secara logis. Validasi batas grup, kedekatan tetangga dan aturan penyelesaian. Tolak konflik dengan 409.
3. Jika celah habis atau mendekati batas bilangan, beri jarak ulang hanya grup tujuan di transaksi tersebut. Pindah status otomatis menempatkan parent di akhir grup baru. Evaluasi kedua parent saat konversi. Tulis efek turunan, naikkan revision sekali, catat audit dan commit. Revisi tingkat Target sengaja konservatif, dapat menolak suntingan paralel yang berbeda.
4. Saat filter aktif, sort nonmanual atau hanya sebagian urutan dimuat, matikan seret dan jelaskan alasannya. Dropdown status tetap tersedia. Untuk pindah tanpa tetangga melalui dropdown, server menambahkan di akhir status tujuan, tanpa mengubah urutan grup asal lainnya. Penempatan seret pada grup berisi membutuhkan ID tetangga.
5. Batalkan kueri yang sedang berjalan, simpan snapshot cache, tampilkan posisi optimistis dan serialkan mutasi per Target. Jangan menandai bukti atau progres sebagai final sebelum respons. Pulihkan snapshot bila ditolak, lalu baca ulang saat konflik atau respons hilang. Jangan retry mutasi otomatis. Invalidate detail, daftar terkait, progres dan dashboard setelah commit. Anggota lain mendapat urutan resmi pada refetch, tanpa janji realtime.

~~~mermaid
sequenceDiagram
  participant UI as List atau Board
  participant Q as TanStack Query
  participant B as BFF eksplisit
  participant L as Laravel
  UI->>Q: Simpan snapshot dan pindahkan kartu
  Q->>B: move dengan revision
  B->>L: Teruskan identitas sesi dan input tervalidasi
  L->>L: Kunci, cek anggota, bukti dan urutan
  alt Sah
    L-->>Q: Melalui BFF, hasil commit dan revision baru
    Q-->>UI: Sinkronkan dan perbarui ringkasan
  else Konflik atau ditolak
    L-->>Q: Melalui BFF, 409 atau 403 atau 422
    Q-->>UI: Pulihkan lalu muat ulang sesuai izin
  end
~~~

## Batas perluasan

Pertahankan Target sebagai wadah kerja generik. Event Planning kelak dapat merujuk target_id melalui modul tersendiri jika dibutuhkan. Jangan menambah kolom acara, tabel polimorfik, layanan realtime atau kaitan Daily Report saat ini.

### 5.5B.1 — Sinkronisasi ruang kerja
List dan Board memakai satu pengamat tugas per akun, peran dan Target. Penyegaran 30 detik berhenti saat tab tersembunyi. Revisi lama diabaikan. Progres dan status mengikuti Laravel.

### 5.5B.2 — Pemindahan kartu

Board memakai keluarga klasik @dnd-kit/core 6.3.1, sortable 10.0.0 dan utilities 3.2.2. Overlay terpisah dari Motion kolom. Garis sisip menunjukkan tujuan tanpa mengubah cache saat drag. Saat drop, kirim move sekali dengan revisi dan tetangga stabil. Filter dan pengurutan lokal hanya mengizinkan perubahan status tanpa tetangga. Repositori menyatukan semua halaman pada revisi yang sama.

List dan Board berbagi cache optimistis. Jeda polling dan penyegaran fokus selama drag atau mutasi. Jika gagal, pulihkan hanya entri optimistis yang belum diganti, lalu baca ulang data server tanpa mengulang mutasi. Bila bukti kurang, formulir Aktivitas memegang revisi dan tetangga hingga penyelesaian atomik. Batal tidak memindahkan kartu. Tidak ada perubahan skema.

### 5.6A — Analitik bersama
AnalyticsRequest memvalidasi permintaan dan AnalyticsFilter menetapkan satu kalender WIB. GetCrmAnalytics memakai CrmAnalyticsRepositoryInterface untuk lingkup yang dapat dipakai kembali saat ekspor. Filter tenaga kerja pada Target mengikuti keanggotaan aktif, pada tugas mengikuti penerima, pada pelanggan mengikuti relasi Target aktif dan pada Aktivitas mengikuti penulis. Tanpa filter relasi, pelanggan tanpa Target dan tugas tanpa penerima tetap masuk total. Aktivitas langsung pada pelanggan tidak masuk filter Target atau kategorinya.

TargetRepository.visible dan eligible membatasi akses dan tenaga kerja. ActivityRepository.visible mempertahankan akses riwayat termasuk relasi lama melalui assignment. Penulis lama ditelusuri dari assignment bila created_by kosong. Produktivitas menggunakan profil Employee aktif dan lengkap saat ini. Statistik lama bukan snapshot pembagian divisi. Agregasi tugas dan penulis dipisahkan sebelum digabung untuk mencegah penggandaan. Progres menggunakan GetTargetProgressUseCase pada grafik tugas halaman yang diminta. Tanpa cache tambahan, migrasi atau pencatatan mutasi untuk pembacaan.
