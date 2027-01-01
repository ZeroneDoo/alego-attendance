# MOD-14 · Target

APPROVED · PARTIAL · NOT_VERIFIED

Koordinasikan kerja pribadi atau tim secara ringan. Planning & Events tetap terpisah. Tanpa manajemen proyek kompleks, peringkat atau skor.

## Kebutuhan dan data target

- TGT-FR-001 — Nama wajib, deskripsi opsional, mulai hari ini secara bawaan dan dapat diubah, tenggat opsional, prioritas awal Normal. Pelanggan boleh kosong atau lebih dari satu. Dukung banyak anggota Employee dan target pribadi.
- TGT-FR-002 — Capaian numerik opsional berisi nilai target, satuan dan realisasi saat ini yang diperbarui manual. Tampilkan persentase capaian terpisah dari progres tugas.

## Aturan dan alur

- TGT-BR-001 — E pembuat otomatis pemilik dan anggota. Penghapusan anggota segera mencabut akses kecuali ada dasar izin lain. Peringatkan tugas terbuka miliknya tanpa memaksa alih tugas. Pertahankan penugasan historis.
- TGT-BR-002 — Server menghitung persentase tugas utama aktif selesai dari semua tugas utama aktif berbobot sama. Abaikan Sampah dan jangan hitung subtugas langsung. Nol tugas berarti 0%. Hanya jika jumlah positif dan semuanya selesai, target otomatis selesai. Tugas baru belum selesai atau dibuka kembali membuka target. Angka capaian tidak memutuskan status.
- TGT-BR-003 — Status Belum Dimulai, Berjalan, Selesai terpisah dari arsip. Lewat tenggat tetap bisa diedit. Izinkan arsip pekerjaan belum selesai setelah konfirmasi. Arsip hanya baca, menjaga tugas, aktivitas dan bukti. Pulihkan untuk melanjutkan.

Buat → pilih pelanggan dan anggota → kerjakan di Kanban → server hitung ulang setiap perubahan tugas → selesai atau lanjut → arsip dan pulihkan.

## Izin target

| Aktor | Cakupan |
|---|---|
| Super Admin | Pantau semua |
| Admin | Kelola semua, tunjuk atau alihkan pemilik ke anggota E aktif, kelola capaian serta relasi pelanggan tanpa menerima penugasan |
| Employee | Buat target pribadi, terima target dari A, pemilik mengundang E aktif dan memulihkan target sendiri bila berizin. Anggota aktif menautkan pelanggan berizin. Pemilik aktif dapat mengalihkan kepemilikan, mengelola capaian dan melepas tautan |
| Operator | Tanpa akses |

## Antarmuka

Sembunyikan kode di seluruh UI, pertahankan identitas internal. Kartu ringkasan, cari, filter, paginasi, avatar, indikator tenggat, progres, capaian dan ringkasan kontribusi operasional anggota. Tab Daftar, Papan, Aktivitas, Ringkasan dan Sampah. Papan bawaan, preferensi per akun dan target. Pertahankan Kanban.

## Implementasi saat audit dan selisih

StoreTargetRequest menerima satu customer_id dan ManageTargets memeriksa created_by. GetTargetProgressUseCase merata-ratakan progres tugas termasuk fraksi subtugas. TargetRepository mencatat removed_at. Relasi jamak, pemilik terpisah dan formula baru belum tercermin pada jalur ini. [GAP-14 dan bukti sumber](../../development/IMPLEMENTATION_GAPS.md).

[Rute Laravel](../../../backend/routes/api.php) di bawah /api · GET/POST targets, GET/PUT targets/{id}, GET targets/{id}/cover, GET target-members dan POST targets/{id}/{action} untuk archive atau restore.

Dependensi · MOD-02, MOD-03, MOD-13, MOD-15, MOD-16, MOD-18. Lihat [aturan bersama](../../shared/BUSINESS_RULES.md).

## Penerimaan dan regresi

- TGT-TC-001 — Uji 0 tugas, lalu 1 selesai dari 2 dengan subtugas separuh pada tugas kedua. Hasil 0% lalu 50%. Capaian 100% tidak menyelesaikan target. Selesaikan semua lalu tambah tugas terbuka, status terbuka kembali.
- TGT-TC-002 — Cabut anggota dengan tugas aktif. Akses langsung ditolak tanpa izin lain dan histori tetap terlihat bagi pengelola. Arsip menolak perubahan hingga pemulihan.
- TGT-TC-003 — Ganti akun dan target, periksa preferensi tidak bocor serta kode tidak muncul di kartu atau label aksesibel.

## DOC-02.1 · APPROVED

TGT-BR-004 — Admin atau pemilik target aktif dapat mengalihkan kepemilikan hanya kepada Employee aktif yang sudah menjadi anggota. Jaga pembuat asli, riwayat pemilik dan keanggotaan pemilik lama jika masih aktif. Admin mengelola tanpa menjadi pemilik.

TGT-BR-005 — Hanya Admin dan pemilik aktif mengatur sasaran, satuan dan realisasi. Sasaran > 0, realisasi ≥ 0. Audit perubahan. Tampilkan persentase aktual meski lebih dari 100%, batasi panjang bilah pada 100%. Penyelesaian tetap mengikuti tugas.

TGT-BR-006 — Anggota aktif dapat menautkan pelanggan berizin. Hanya Admin dan pemilik target dapat melepas tautan. Ikuti CUS-BR-004. Karyawan dapat diarsipkan tanpa pengalihan wajib atau otomatis. Tampilkan peringatan aksesibel pada avatar nonaktif, tunjukkan pekerjaan terdampak kepada Admin dan izinkan anggota aktif berwenang melanjutkan.

TGT-BR-007 — Saat target diarsipkan, seluruh tugas, subtugas, aktivitas dan lampiran hanya baca. Pertahankan sejarah dan ikuti FLW-BR-003.

TGT-TC-004 — Tolak penerima nonanggota dan sasaran nol. Alihkan ke anggota aktif lalu pastikan pembuat dan anggota lama terjaga. Realisasi 125 dari 100 menampilkan 125% dengan bilah penuh tanpa menyelesaikan tugas.

## NEEDS_CLARIFICATION

Bagaimana status setelah tugas terakhir masuk Sampah dan bagaimana menangani pelepasan pelanggan yang masih dirujuk tugas?

TGT-TC-005 — Server menghitung tugas utama selesai dibagi tugas utama yang memenuhi syarat × 100, tanpa Sampah. Kosong menghasilkan 0%. Empat dari lima menghasilkan 80%, meskipun capaian numerik 6 dari 10 menghasilkan 60%. Tampilkan progres anak di kartu tugas tanpa bobot langsung pada target. Buka kembali tugas dan cek kalkulasi ulang. Uji juga TSK-BR-004, syarat seluruh anak wajib selesai, bukti aktivitas, proteksi revisi, antrean optimistis serta rollback.
