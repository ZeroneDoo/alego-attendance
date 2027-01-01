# MOD-21 · Audit Trail

APPROVED · PARTIAL · NOT_VERIFIED

Sediakan jejak pertanggungjawaban lintas modul bagi Operator tanpa membuka isi bisnis yang tidak diperlukan. Login terakhir pribadi berada di [profil](../23-profile-preferences/README.md).

## Akses, data dan aturan target

- AUD-BR-001 — Hanya Operator boleh membaca dan mengekspor audit pusat. Tolak Super Admin, Admin dan Employee termasuk lewat URL langsung. Catatan tidak dapat diubah melalui operasi aplikasi. Tidak ada penghapusan manual termasuk oleh Operator. Retensi otomatis [dua tahun](../../shared/FILE_STORAGE.md).
- AUD-FR-001 — Rekam login berhasil dan gagal, logout, siklus akun, penolakan otorisasi, perubahan bisnis penting yang berhasil, akses dan unduhan berkas sensitif, koreksi absensi, keputusan izin, perubahan laporan, mutasi CRM, pembuatan dan unduhan ekspor, operasi cadangan, pembersihan penyimpanan serta perubahan konfigurasi penting.
- AUD-BR-002 — Jangan membanjiri audit dengan filter UI, navigasi biasa, heartbeat, pengetikan draf atau perubahan urutan kecil tanpa pergantian status. Bedakan kegagalan autentikasi dari mutasi berhasil. Untuk pelaku tidak teridentifikasi jangan mengarang identitas.
- AUD-FR-002 — Simpan waktu, snapshot pelaku dan peran saat kejadian, modul, aksi, subjek, hasil, ID permintaan, IP bila relevan, informasi browser dan perangkat, ringkasan bidang berubah serta nilai lama dan baru yang aman. Jangan catat sandi mentah, rahasia autentikasi, token, isi berkas privat, GPS mentah, detail medis sensitif atau data pribadi berlebih. Sanitasi sebelum penyimpanan, tampilan dan ekspor.

## Alur, UI dan ekspor

Peristiwa → seleksi dan sanitasi → catat → indikator realtime ada data baru → Operator menyegarkan manual → telusuri detail atau ekspor. Jangan menggeser halaman ketika event masuk.

AUD-FR-003 — Pencarian, filter tanggal, modul, pelaku dan tindakan, paginasi server serta dialog detail. Validasi tanggal, pilihan dan halaman. DataTable desktop, filter seluler Bottom Sheet dan isi detail bergulir. Skeleton, kosong sesuai filter dan retry mempertahankan kriteria. Ekspor CSV dan Excel tersanitasi termasuk pencegahan formula berbahaya. Audit pembuatan serta unduhan tanpa merekam isi ekspor. Hak ini terpisah dari rekap MOD-22.

## Implementasi dan kontrak

GET /api/audit-trail khusus Operator melalui [BFF](../../../frontend_v2/app/api/bff/audit-trail/route.ts). [AuditRequest](../../../backend/app/Http/Requests/AuditRequest.php) menerima page, search, action, date dan module. [AuditRepository](../../../backend/app/Repositories/AuditRepository.php) mengambil ID, nama dan peran dari snapshot saat kejadian serta 15 baris per halaman. [ListAudit](../../../backend/app/UseCases/Audit/ListAudit.php) menghasilkan items, modules, actions, total dan last_page. [Pencatat](../../../backend/app/Services/ActivityLogService.php) menyimpan hasil, UUID permintaan, properti tersaring, IP bila relevan serta kategori browser dan perangkat sesuai informasi yang diterima server. AuditProperties menyaring ulang saat dibaca. Retensi dan ekspor tetap di IMP-03C.

PROPOSED — Pertahankan respons daftar, tambah filter pelaku dan pembacaan detail tersanitasi. Batasi permintaan ekspor serta pengambilan hasil ke Operator. Jangan sediakan operasi edit atau hapus. Gunakan [sinyal privat](../../architecture/REALTIME.md) tanpa payload audit.

## Penerimaan dan regresi

- AUD-TC-001 — Uji empat peran pada daftar, detail dan ekspor. Ganti nama atau peran sesudah kejadian, snapshot tetap. Pengguna tak dikenal tidak membuka identitas lain.
- AUD-TC-002 — Uji berkas dan koreksi sensitif, formula pada teks CSV, ekspor tercatat, pergantian halaman saat event masuk dan batas retensi. Penghapusan manual selalu ditolak.

Dependensi MOD-01, MOD-02, MOD-22, MOD-24–27 dan modul penghasil kejadian.

AUD-BR-003 — APPROVED. Pertahankan ID pelaku, nama dan peran saat kejadian, timestamp serta identitas historis relevan. Perubahan nama, peran, status atau arsip tidak boleh menulis ulang identitas lama. Status akun sekarang boleh ditampilkan terpisah.

IMP-03A — Migrasi kompatibel menerima rekaman lama dengan snapshot kosong. Pertahankan referensi asli dan tampilkan keterangan data historis tidak tersedia. Jangan mengisi nama atau peran masa lalu dari akun saat ini. Bandingkan jumlah dan atribusi sebelum dan setelah migrasi.

Lihat [GAP-21](../../development/IMPLEMENTATION_GAPS.md) dan [rute Laravel saat audit](../../../backend/routes/api.php).

## Matriks kejadian operasi

| Sumber | Kejadian yang diaudit |
|---|---|
| MOD-23 dan MOD-24 | Pencabutan sesi, termasuk pelaku dan alasan logout paksa. Jangan simpan ID sesi mentah |
| MOD-25 | Perubahan penting status dan catatan penanganan, retry terpilih, pengumuman dan peralihan maintenance, akses pemulihan darurat |
| MOD-26 | Konfigurasi, pembuatan, verifikasi, proteksi, rotasi, unduhan dan recovery beserta hasil tanpa rahasia atau isi |
| MOD-27 | Perubahan kebijakan, konfirmasi arsip dan pembersihan, permintaan, keputusan dan hasil pemulihan, identitas pekerjaan serta hitungan aman |

Terapkan AUD-BR-002 dan AUD-BR-003. Hindari pencatatan berulang setiap sampel monitoring.
