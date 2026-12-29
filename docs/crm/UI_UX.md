# CRM · Rancangan interaksi

Acuan utama [DESIGN_SYSTEM](../DESIGN_SYSTEM.md) dan UI-R1–R4. Direktori referensi CRM belum tersedia saat perencanaan. Ambil pola interaksi ClickUp untuk pekerjaan berkelompok dan panel detail. Pertahankan sidebar putih, kanvas netral, aksen emerald, tipografi, radius dan kepadatan Alego. Semua teks antarmuka dalam Bahasa Indonesia.

## Navigasi dan tampilan yang disetujui

- **Pelanggan dan Kategori Pelanggan (5.1)** berada di Master Data. Tabel pelanggan memiliki ringkasan terfilter, pencarian, arsip, detail dan tautan WhatsApp. Formulir memisahkan identitas, kontak, lokasi dan informasi tambahan. Peringatan duplikat mempertahankan isian sampai dikonfirmasi. Riwayat interaksi dan Target menunggu fase terkait.
- **Target** menyediakan kisi dan daftar. Tampilkan judul, Customer bila ada, tenggat opsional, avatar anggota bertumpuk dengan nama aksesibel dan jumlah sisanya, serta batang progres dengan angka. Pisahkan indikator selesai dari persen. Saat 100% tanpa bukti tampilkan “Aktivitas diperlukan”.
- **Detail Target 5.2** menyediakan ringkasan, sampul, metadata dan anggota. Formulir edit juga mengelola keanggotaan. Kategori Target berada di Master Data. Kisi atau daftar Target di /crm/targets disimpan per akun melalui alego:target-view:{userId}. Jika penyimpanan tidak tersedia, gunakan kisi dan simpan perubahan hanya di memori.
- **5.3B** menambah Daftar Tugas dan Sampah. Baris dikelompokkan menurut status tugas utama. Tampilkan Menunggu Aktivitas saat semua anak selesai tanpa bukti. Identitas pembuat dan penghapus memakai ID pengguna bila nama tidak tersedia. Label bisa dibuat, dipasang dan dilepas. Sejak 5.3C pemilih label juga menyediakan perubahan nama dan warna serta konfirmasi penghapusan definisi sesuai izin. Papan dan Berkas menyusul. Ingat pilihan Daftar Task atau Papan per pengguna dan Target, terpisah dari preferensi kisi Target.
- **Daftar** mengelompokkan Belum dimulai, Dikerjakan dan Selesai dalam bagian yang dapat dilipat. Baris utama menampilkan jumlah anak dan tombol ekspansi. Tambah cepat di grup, ubah penanggung jawab, prioritas dan tenggat langsung. Tambah di Selesai tidak boleh melewati syarat Activity. Gunakan formulir awal Belum dimulai dengan penjelasan.
- **Papan** menampilkan tiga kolom status, kartu dengan label, checklist anak, progres dan tambah cepat. Beri area tujuan yang tetap terlihat pada kolom kosong. Perubahan status anak memperbarui parent dari respons server.
- **Detail Task** memakai panel kanan, selebar layar di ponsel. Sajikan status, penerima, rincian, Subtask. Timeline dan lampiran privat tersedia dalam drawer sejak 5.4B. Tampilkan alasan aksi tidak tersedia. Dropdown “Jadikan Subtask” membuka pilihan induk sah. “Jadikan Task utama” melepas induk. Tampilkan dampak perubahan sebelum konfirmasi.
- **Aktivitas** menampilkan riwayat global di /activities. Pembuatan mengikuti konteks pelanggan, Target, tugas atau subtugas. Tampilkan penulis, waktu WIB, hubungan dan akses berkas privat. Rencana tampilan Berkas merangkum lampiran yang diizinkan tanpa unggahan kedua.

## Rekomendasi aksesibilitas

Gunakan ulang tabel, Skeleton, kontrol formulir, badge, modal Employee/Division dan dialog konfirmasi. Bedakan pemuatan awal, hasil kosong, kegagalan dengan Coba lagi dan pembaruan latar. Pertahankan isi yang sudah ada saat refetch. Label berwarna selalu disertai teks kontras.

Gunakan pegangan khusus dengan sensor pointer, sentuh dan keyboard. Batasi touch-action pada pegangan agar gulir tetap berfungsi. Spasi untuk mengangkat/meletakkan, panah memilih tujuan, Escape membatalkan. Umumkan posisi dan kegagalan melalui live region. Sediakan dropdown status serta aksi naik/turun tanpa seret. Ikuti [batas filter dan urutan](ARCHITECTURE.md).

dnd-kit mengendalikan transform pembungkus luar. Motion hanya pada isi dalam, hentikan animasi posisi lain selama drag. Gunakan ease-out 200–300 ms, stagger 50 ms maksimal 250 ms, press 0,96 dengan spring pada tombol, asal pemicu untuk modal dan dropdown. Hormati reduced motion dan jangan ulangi animasi saat refetch. Jaga fokus panel, penguncian gulir, Escape untuk lapisan teratas dan pengembalian fokus ke pemicu.

### 5.5A — Ruang kerja Target

Detail membuka Daftar Tugas dengan progres server, anggota, tab Aktivitas, Ringkasan dan Sampah. Riwayat global tersedia melalui aksi sekunder di daftar dan detail Target. Grup Belum Dimulai, Berjalan dan Selesai dapat dilipat. Pembuatan mengikuti status awal Belum Dimulai. Pencarian dan filter mencakup subtugas dengan induknya, pengurutan lokal berlaku pada tugas utama.

Drawer menempatkan informasi dan satu timeline kontekstual berdampingan pada layar lebar. Di ponsel gunakan satu alur gulir dan pintasan Aktivitas. Subtugas memiliki akses kembali ke induk. Gunakan dialog bersama untuk perubahan dan bukti privat.

### 5.5A.1 — Penyempurnaan ruang kerja
Kode Target berada di Ringkasan. Gunakan Aktivitas Target untuk konteks lokal dan Semua Aktivitas untuk riwayat global. Filter daftar bertahan saat berpindah tab. Baris ringkas menyediakan penyuntingan langsung dan penanda bukti aktivitas. Avatar gagal menampilkan inisial. Drawer desktop membagi properti dan aktivitas 60/40 dengan gulir terpisah. Klik judul atau deskripsi untuk menyunting. Form aktivitas berada di bawah timeline.

### 5.5B.1 — List dan Board
Board menjadi tampilan awal. Preferensi List/Board tersimpan per akun dan Target di perangkat. Kedua tampilan berbagi filter, urutan, toolbar dan drawer. Tiga kolom tetap berisi tugas utama tanpa sampul. Subtugas tampil sebagai progres. Tambah cepat di Belum Dimulai. Jumlah aktivitas dan lampiran yang kosong atau belum tersedia disembunyikan.

Keputusan interaksi 5.5B.2 — Seluruh kartu dapat diseret kecuali kontrol interaktif. Filter tetap mengizinkan perubahan status. Nonaktifkan pengurutan manual jika posisi ambigu. Subtugas belum selesai menghalangi penyelesaian induk. Bila hanya bukti yang kurang, buka formulir Aktivitas dengan penyelesaian atomik.

### 5.5C — Pengurutan List
Gunakan pegangan di kiri baris untuk menyeret. Pada layar sentuh, tekan lama pegangan. Dengan keyboard, gunakan Spasi untuk mengangkat dan meletakkan, panah atas/bawah untuk posisi, kiri/kanan untuk grup, dan Escape untuk batal. Grup terlipat terbuka setelah 400 ms saat dituju. Pembatalan mengembalikan lipatan.

List dan Board berbagi urutan dan formulir Aktivitas untuk penyelesaian. Saat filter atau pengurutan lokal aktif, tugas utama hanya bisa berpindah status. Subtugas hanya bisa diurutkan dengan saudara berstatus sama tanpa filter atau pengurutan lokal. Perubahan hierarki tetap melalui menu.

### 5.5D.2 — Metadata ruang kerja
Board, List dan pratinjau seret memakai ikon aktivitas, lampiran dan rasio subtugas selesai dengan keterangan Indonesia. Indikator bukti tetap terpisah karena aktivitas anak dapat memenuhi syarat induk. Tenggat mengikuti WIB dan diperbarui saat tengah malam atau kembali ke tab. Tanpa tenggat memakai warna redup, mendatang abu kebiruan, hari ini amber, terlambat merah dan selesai dengan tenggat emerald.
