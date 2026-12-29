# Aturan bisnis CRM

## Dikonfirmasi

| Tindakan | Super Admin dan Admin | Employee |
|---|---|---|
| Membuat Target | Ya | Ya, otomatis anggota |
| Membaca Target | Semua Target | Hanya anggota aktif Target tersebut, termasuk isi operasionalnya |
| Mengubah Target | Ya | Hanya pembuat yang masih anggota |
| Mengelola anggota lintas divisi | Semua Target aktif | Hanya Target aktif buatannya |
| Arsip / pulihkan Target | Keduanya | Hanya arsip Target buatannya |
| Kategori Target | Buat, baca, ubah, arsip dan pulihkan | Baca kategori tersedia |
| Membuat Task | Ya | Anggota |
| Menugaskan Task | Hanya kepada anggota | Anggota dapat menugaskan anggota lain |
| Status dan urutan | Ya, syarat bukti tetap berlaku | Penerima tugas, pembuat tugas atau pembuat Target yang masih anggota |

Operator ditolak pada seluruh sumber daya operasional CRM. Pembuat Target administratif tidak otomatis mendapat profil Employee. Anggota dan penerima tugas dapat berjumlah lebih dari satu. Penerima Subtask dipilih terpisah dari parent dalam Target yang sama. Pembuat Task tidak memperoleh hak ubah Target dari pembuatan Task.

Status Task adalah `todo`, `in_progress`, `completed`. Prioritas adalah `urgent`, `high`, `normal`, `low`. Label mendukung warna kustom. Target diarsipkan tanpa penghapusan permanen.

### Penyelesaian dan bukti

- Subtask hanya punya satu parent yang merupakan Task utama di Target yang sama. Tolak relasi diri, siklus dan cucu. Konversi hanya lewat aksi eksplisit.
- Subtask boleh selesai tanpa Activity. Task utama tanpa anak memerlukan setidaknya satu Activity pada dirinya dan tindakan penyelesaian yang sah.
- Parent dengan anak selesai otomatis ketika semua anak selesai dan ada minimal satu Activity pada parent atau salah satu anaknya. Periksa kembali saat anak terakhir selesai maupun saat Activity baru ditambahkan setelahnya.
- Activity langsung pada Customer atau Target tidak menjadi bukti Task. Activity dari Target lain, cabang lain atau Daily Report tidak dapat dipakai. Tidak ada approval.
- Semua jalur perubahan status memakai syarat yang sama, termasuk dropdown, seret, dan pembaruan otomatis.

~~~mermaid
flowchart TD
  M[Perubahan sah] --> C{Subtask?}
  C -->|Ya| S[Simpan status anak tanpa syarat Activity]
  S --> P[Evaluasi ulang parent]
  C -->|Tidak| H{Memiliki anak?}
  H -->|Ya| P
  H -->|Tidak| L{Aktor berwenang dan Activity sendiri?}
  L -->|Ya| D[Selesai]
  L -->|Tidak| N[Tolak permintaan selesai yang tidak sah]
  P --> E{Semua anak selesai dan ada bukti terkait?}
  E -->|Ya| D
  E -->|Tidak| W[Belum memenuhi syarat selesai]
~~~

### Progres

Target kosong bernilai 0% dan todo. Arsip independen. Status tetap todo selama semua tugas aktif todo. Sebagian pekerjaan berjalan atau selesai menghasilkan in_progress. Completed memerlukan seluruh tugas utama selesai dengan bukti yang sah. Pembukaan ulang atau penambahan pekerjaan yang belum selesai membatalkan status completed. Nilai kuantitatif lama tidak dihitung.

Untuk setiap Task utama gunakan pecahan jumlah anak selesai dibagi jumlah anak jika ada anak. Tanpa anak gunakan 1 bila selesai dan 0 selain itu. Target = 100 × jumlah pecahan / jumlah Task utama. Jangan memasukkan anak lagi atau membulatkan per Task. Pembulatan hanya di keluaran akhir.

| Task | Anak selesai | Progres |
|---|---|---|
| A | 4/4 | 100% |
| B | 2/4 | 50% |
| C | 1/5 | 20% |
| D | 0/3 | 0% |

Hasil **42,5%** dari (1 + 0,5 + 0,2 + 0) / 4 × 100. Semua anak selesai tanpa Activity memberi progres 100% tetapi parent belum selesai. Status tidak boleh diturunkan dari persen.

## Pelanggan · Berlaku mulai 5.1

Admin dan Super Admin mengelola pelanggan dan kategori termasuk arsip dan pemulihan. Employee membaca semua pelanggan nonarsip serta kategori tersedia, membuat pelanggan dan hanya mengedit atau mengarsipkan miliknya. Hanya pengelola dapat memulihkan. Operator tidak mendapat akses. Identitas pembuat berasal dari sesi.

Kontak opsional. Status manual prospect (awal), active atau inactive terpisah dari arsip. Kategori terarsip tetap terhubung, tetapi tidak dapat ditetapkan baru. Nama pelanggan atau nomor WhatsApp yang cocok dengan pelanggan nonarsip lain memerlukan konfirmasi sebelum penyimpanan. Tidak ada penggabungan otomatis.

## Target dan anggota · Berlaku mulai 5.2

Admin dan Super Admin boleh membuat Target kosong. Pembuat Employee otomatis ikut serta dan tidak boleh dilepas, termasuk oleh pengelola. Tidak ada PIC atau anggota utama. Anggota yang dilepas kehilangan akses, riwayat keanggotaannya dipertahankan. Arsip hanya dapat dibaca, lalu dipulihkan pengelola. Pelanggan dan kategori opsional yang kemudian diarsipkan tetap terhubung. Jangan memilih arsip sebagai relasi baru.

## Backend 5.3A — Tugas, label dan Sampah

- Admin dan Super Admin mengelola semua tugas. Anggota dapat membaca seluruh tugas, membuat dan menduplikasi tugas, mengatur penerima serta membuat label. Hanya pengelola, pembuat Target dan pembuat tugas yang dapat mengedit informasi dan mengonversi hierarki. Hak penugasan terpisah dari edit informasi. Target arsip tidak dapat diubah.
- Penerima boleh kosong. Tenggat melampaui tenggat Target menghasilkan peringatan. Duplikasi menyalin judul, deskripsi, prioritas, label dan anak aktif dengan ID baru. Tanggal, penugasan, bukti, lampiran dan riwayat tidak disalin. Salinan Subtask tetap pada induknya.
- Membuka ulang anak membuka induknya. Pembukaan ulang manual induk tetap berlaku hingga evaluasi cabang berikutnya. Induk dengan anak yang sudah berjalan tidak dapat dikembalikan ke todo. Melepas anak terakhir mengembalikan syarat bukti sendiri. Anak yang menjadi utama dan kehilangan syarat selesai kembali ke in_progress. Konversi utama menjadi anak ditolak bila ada anak, termasuk di Sampah, agar pemulihan tidak menghasilkan cucu.

- Task dan Subtask hanya dihapus secara lunak oleh pembuat, Admin atau Super Admin, termasuk jika sudah selesai. Pembuat Employee wajib tetap menjadi anggota Target. Tidak ada endpoint penghapusan permanen. Retensi Sampah tidak terbatas.
- Pertahankan Activity, lampiran serta penugasan. Pengguna berwenang tetap dapat membaca Activity di Sampah.
- Menghapus parent turut menghapus anak aktif. Pemulihan parent hanya memulihkan anak yang dihapus oleh operasi yang sama. Anak yang sudah dihapus sebelumnya tetap di Sampah.
- Hitung ulang progres dan status setelah penghapusan atau pemulihan. Abaikan Task dan Subtask terhapus pada pembilang maupun penyebut aktif. Jika tidak tersisa Task utama, kembalikan 0% dan todo.
- Anggota dengan tugas atau subtugas tidak terhapus berstatus todo atau in_progress tidak dapat dilepas. Alihkan terlebih dahulu. Pemulihan batch ditolak bila ada penerima yang bukan lagi anggota aktif. Kembalikan keanggotaan terlebih dahulu.

## Activity 5.4A

- Admin dan Super Admin mengelola Activity. Employee membaca dan mencatat pada Customer tersedia atau Target yang diikuti, hanya mengubah dan mengarsipkan catatan sendiri selama akses masih berlaku. Operator tidak memiliki akses. Arsip Target dan Sampah tugas hanya dapat dibaca.
- Riwayat peristiwa boleh mendahului waktu pencatatan. Penulis tetap, editor terakhir diperbarui. Audit teknis tidak memuat isi atau berkas. Tindak lanjut hanya indikator tanggal WIB.
- Bukti aktif pada tugas atau anak aktif dapat menyelesaikan induk secara otomatis ketika semua anak aktif selesai. Kehilangan bukti terakhir membuka kembali tugas utama yang selesai. Progres induk tetap berasal dari anak. Tidak ada persetujuan, pembuatan tugas otomatis atau hubungan dengan Laporan Harian.

## Keputusan terbuka dan rekomendasi

Usulan berikut memerlukan persetujuan. Tolak aksi yang belum memiliki kebijakan saat implementasi.

| Area | Rekomendasi |
|---|---|
| Label | Perubahan dan penghapusan label belum dibuka. |

### 5.6A — Keputusan CRM Overview
- Halaman khusus dengan bulan berjalan sebagai bawaan, preset dan rentang khusus. Penyegaran frontend 5.6B tiap 60 detik hanya ketika terlihat.
- Persentase penyelesaian hanya tugas utama. Progres berbobot Target tetap terpisah. Produktivitas disajikan per indikator tanpa skor gabungan. Peringkat khusus Admin dan Super Admin.
- Penugasan bersama menyumbang sekali per penerima dan sekali pada total perusahaan. Aktivitas dikreditkan kepada penulis.
- Arsip keluar dari operasi aktif, riwayat Aktivitas yang masih berizin dipertahankan. Employee hanya melihat statistik pribadi dan progres Target yang diikuti. Operator tidak memiliki akses.
- Tenggat dekat mencakup hari ini sampai tiga hari kalender berikutnya di WIB. Filter divisi, karyawan, Target dan kategori Target harus beririsan dengan hak akses.
