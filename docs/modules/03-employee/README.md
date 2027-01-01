# MOD-03 · Karyawan

APPROVED · PARTIAL · NOT_VERIFIED

Kelola identitas kerja dan kesinambungan penugasan. Kecualikan atribut HR tambahan.

## Target

- EMP-FR-001 — Simpan foto, nama lengkap, email, telepon, kode, satu divisi, jabatan teks bebas, tanggal bergabung dan status aktif, nonaktif atau arsip. Kode otomatis unik stabil seperti EMP0001 tidak didaur ulang.
- EMP-BR-001 — Kewajiban mulai sesuai tanggal bergabung dan kalender. Arsip langsung tanpa wajib alih tugas mencabut sesi dan menghentikan kewajiban mendatang. Tolak penugasan baru untuk nonaktif atau arsip. Jaga sejarah divisi, absensi, laporan, pelanggan, target, tugas selesai, penugasan, aktivitas dan bukti.

## Alur dan akses

Buat akun bersama profil → edit atau pindah divisi → arsip → alihkan pekerjaan terbuka bila perlu.

| Aktor | Aksi dan cakupan |
|---|---|
| SA dan A | Kelola dan pulihkan semua karyawan termasuk foto |
| E | Perbarui foto sendiri |

## Data dan antarmuka

Edit divisi dari formulir karyawan. Tampilkan indikator kuning ambar untuk penerima nonaktif pada tugas belum selesai. Pengalihan menjaga bukti lama.

## Implementasi dan kontrak saat audit

Employee::complete memeriksa arsip dan divisi. Migrasi account_lifecycle memuat archived_at. EmployeeFormModal masih menawarkan A kepada SA. [Rute Laravel](../../../backend/routes/api.php) · POST employees, PUT employees/{id}, POST employees/{id}/archive dan restore

Dependensi · MOD-01, MOD-02, MOD-04, MOD-06. [Aturan bersama](../../shared/BUSINESS_RULES.md)

## Selisih dan keputusan terbuka

[GAP-03](../../development/IMPLEMENTATION_GAPS.md) · Pisahkan relasi Admin lama secara eksplisit. Verifikasi kode permanen, histori divisi, blokir penugasan dan indikator tugas.

Bagaimana memetakan Admin lama yang memiliki transaksi Employee?

## Penerimaan dan kasus batas

EMP-TC-001 menguji EMP-FR-001 dan EMP-BR-001. Arsipkan penerima tugas terbuka, cek peringatan, tolak tugas baru dan pastikan bukti serta tugas selesai tetap utuh setelah pengalihan. Buat E berikutnya dengan kode berbeda.

## Rujukan DOC-03

Kelola foto manual menurut [MOD-23](../23-profile-preferences/README.md). Ikuti [MOD-14](../14-target/README.md) untuk pemilik nonaktif tanpa alih otomatis serta [MOD-17](../17-follow-up/README.md) untuk tanggung jawab tertunda.

## Kompatibilitas IMP-01A

Daftar, detail dan mutasi profil karyawan hanya untuk E. Edit profil tidak mengubah E menjadi A. Relasi A lama tetap tersimpan untuk histori tanpa hak operasional. Akun A baru tidak mendapat kode karyawan atau profil kosong. Lihat [kontrak transisi](../../API.md#imp-01a).
