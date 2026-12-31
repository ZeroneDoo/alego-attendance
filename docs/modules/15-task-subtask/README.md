# MOD-15 · Tugas dan subtugas

APPROVED · PARTIAL · NOT_VERIFIED

Kelola pekerjaan dalam satu target dengan dua tingkat saja. Tanpa subtugas bertingkat atau penghapusan permanen melalui aplikasi.

## Kebutuhan dan data target

- TSK-FR-001 — Buat cepat cukup nama. Deskripsi rich text bersama, mulai, tenggat, penugasan jamak anggota aktif dan label bersifat opsional. Maksimal satu pelanggan dari pelanggan target. Label jamak per tugas, lingkup target dan warna semantik aksesibel.
- TSK-FR-002 — Status Belum Dimulai, Berjalan, Selesai. Prioritas Rendah, Normal (bawaan), Tinggi, Mendesak. Kirim notifikasi internal untuk penugasan, tenggat mendekat, lewat tenggat, pencabutan dan keanggotaan target.

## Aturan dan alur

- TSK-BR-001 — Kebutuhan bukti diatur per tugas utama, aktif secara bawaan. Bila wajib, perlu minimal satu aktivitas sah berizin dari induk atau anak. Subtugas tidak wajib bukti mandiri. Tolak selesai selama ada anak terbuka. Otomatis selesaikan induk saat seluruh anak dan syarat bukti terpenuhi.
- TSK-BR-002 — Simpan aktivitas dan penyelesaian secara atomik. Batal mempertahankan status semula. Tolak penghapusan bukti sah terakhir untuk tugas selesai yang wajib bukti.
- TSK-BR-003 — Hapus lunak ke Sampah, pertahankan relasi dan bukti historis. Hitung ulang progres target setelah hapus dan pulihkan. Pertahankan riwayat selesai saat penugasan dialihkan.

```mermaid
flowchart TD
 A[Minta selesai] --> B{Ada subtugas terbuka?}
 B -->|Ya| C[Tahan status]
 B -->|Tidak| D{Bukti wajib belum ada?}
 D -->|Tidak| E[Selesaikan dan hitung ulang]
 D -->|Ya| F[Form aktivitas]
 F -->|Batal atau gagal| C
 F -->|Valid| G[Simpan aktivitas dan penyelesaian dalam satu transaksi]
 G --> H[Hitung ulang target]
```

## Izin target

| Aktor | Cakupan |
|---|---|
| Super Admin | Pantau saja, bukan penerima |
| Admin | Buat, edit, alihkan dan pulihkan semua, bukan penerima |
| Employee | Pemilik target dan anggota dapat membuat. Pemilik target, pembuat berizin dan penerima dapat mengedit tugas terkait. E berizin menugaskan anggota aktif target dan mengalihkan bila berwenang. Pembuat berizin dapat memulihkan |
| Operator | Tanpa akses |

## Antarmuka

Sembunyikan kode tugas dan subtugas termasuk tooltip dan label aksesibel, simpan ID internal. Gunakan ClipboardAlert ambar dengan tooltip aksesibel menggantikan teks Perlu Aktivitas. Avatar penerima nonaktif atau dikeluarkan memakai CircleAlert ambar dan penjelasan aksesibel. Daftar dan Papan berbagi state. Sheet kanan desktop 60/40, layar penuh seluler bertab Detail dan Aktivitas. Pertahankan drag mouse, sentuh dan keyboard, grup kosong, urutan manual persisten dan urutan anak di lingkup sah. Filter tidak mengubah urutan. Pertahankan pembaruan optimistis, drag berulang segera, antrean tulis terisolasi per akun dan target, revisi dan rollback yang menjaga perubahan sah berikutnya.

## Implementasi saat audit dan selisih

ManageTasks menangani hierarki dan revisi. movement.ts memproyeksikan antrean pending, useTasks membaca snapshot optimistis. TaskRows masih memakai kode dalam petunjuk dan aria-label. GetTargetProgressUseCase menganggap tugas utama tanpa aktivitas kekurangan bukti tanpa sakelar. [GAP-15 dan bukti sumber](../../development/IMPLEMENTATION_GAPS.md).

[Rute Laravel](../../../backend/routes/api.php) di bawah /api · Di targets/{target}/ tersedia GET/POST tasks, GET/PATCH/DELETE tasks/{task}, POST tasks/{task}/{operation} untuk assign, move, hierarchy, duplicate, restore. GET trash dan trash/{task}, GET/POST labels serta PATCH/DELETE labels/{label}.

Dependensi · MOD-03, MOD-13, MOD-14, MOD-16, MOD-20. Lihat [aturan bersama](../../shared/BUSINESS_RULES.md).

## Penerimaan dan regresi

- TSK-TC-001 — Tolak anak tingkat tiga, penerima keluar dan pelanggan di luar target. Uji induk berbukti anak, anak terakhir selesai, bukti opsional dan pembatalan form tanpa mutasi parsial.
- TSK-TC-002 — Pindahkan cepat dua kali ke grup kosong lalu gagalkan operasi awal. Perubahan sah berikut tetap ada, revisi konsisten setelah muat ulang. Uji akun dan target lain, filter serta urutan anak dengan ketiga perangkat input.
- TSK-TC-003 — Hapus dan pulihkan tugas, cek progres serta bukti. Tolak penghapusan aktivitas terakhir. Cabut anggota dan cek peringatan serta pengalihan tanpa mengubah histori selesai.

## DOC-02.1 · APPROVED

TSK-BR-004 — Membuka kembali anak atau menambah anak belum selesai pada induk selesai membuka kembali induk dan target bila syarat selesai gugur. Hitung ulang atomik dengan proteksi revisi. Pertahankan bukti sah tanpa meminta ulang, antrean optimistis dan rollback. TGT-BR-006 serta TGT-BR-007 mengatur penugasan nonaktif dan arsip.

TSK-TC-004 — Buka anak dalam target selesai, periksa status induk dan target berubah bersama. Selesaikan kembali tanpa bukti ganda. Ulangi dengan anak baru dan konflik revisi. Jadwal notifikasi mengikuti [MOD-20](../20-notifications/README.md).

## NEEDS_CLARIFICATION

Siapa yang dapat mengubah kewajiban bukti?
