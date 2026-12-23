# CRM Alego · Blueprint 5.0

**Status** — Pelanggan dan Target tersedia. Phase 5.3A mencakup backend Task, Subtask, label dan Sampah. Antarmuka tugas serta perekaman Activity CRM masih direncanakan.

## Kebutuhan yang disetujui

1. Pengguna yang berwenang membuka informasi Customer dan menelusuri riwayat interaksinya. Customer dapat berdiri sendiri dan memiliki banyak Target. Satu Target boleh tanpa Customer.
2. Super Admin, Admin dan Employee membuat Target bersama, menetapkan anggota lintas divisi dan memantau progres otomatis. Tenggat opsional. Pengarsipan menjaga riwayat.
3. Tim membagi pekerjaan menjadi Task dan Subtask satu tingkat, memberi prioritas, label berwarna dan beberapa penanggung jawab. List dan Board menampilkan pekerjaan dan urutan bersama yang sama.
4. Activity mencatat pekerjaan langsung pada Target atau pada satu Task termasuk Subtask. Gambar dan PDF disimpan privat. Penyelesaian memerlukan bukti sesuai aturan hierarki.
5. Dashboard, pemantauan dan ekspor Excel/PDF menggunakan populasi yang boleh dibaca pengguna. Rincian indikator dan kolom mengikuti persetujuan fase terkait.

Tidak ada persetujuan Activity, modul komentar terpisah, ketergantungan Daily Report atau fitur khusus Event Planning dalam MVP. Operator tidak mendapat akses CRM.

## Contoh penerimaan

Employee membuat Target tanpa Customer, otomatis menjadi anggota, lalu menambahkan Employee divisi lain. Keduanya bisa bekerja pada Task bersama. Employee di luar tim tidak melihat Target, hasil pencarian, berkas atau statistiknya. Setelah seluruh Subtask selesai dan bukti tersedia, parent selesai otomatis dan kedua tampilan menunjukkan hasil yang sama. Pengarsipan tidak menghapus bukti.

## Peta dokumen

[Aturan dan keputusan terbuka](BUSINESS_RULES.md) menjadi acuan izin dan perhitungan. [Data](DATABASE.md), [API](API.md), [arsitektur](ARCHITECTURE.md) dan [UI](UI_UX.md) memisahkan usulan implementasi dari perilaku yang disetujui. [Roadmap](ROADMAP.md) memuat dependensi dan kriteria uji.
