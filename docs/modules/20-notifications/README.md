# MOD-20 · Notifikasi

APPROVED · NOT_IMPLEMENTED · NOT_VERIFIED

Satukan pemberitahuan yang relevan dalam aplikasi. Tanpa menu sidebar tambahan, WhatsApp atau email bisnis. Push opsional per perangkat. Semua peran hanya mengelola kotak masuk sendiri. Operator hanya menerima pesan akun sendiri dan teknis.

## Kebutuhan target

- NTF-FR-001 — Lonceng header, badge belum dibaca dengan batas tampilan 99+, pratinjau dan halaman lengkap. Tab Semua atau Belum dibaca, filter kategori, tandai satu atau semua dibaca, hapus pribadi dan tautan langsung berizin. Penghapusan pribadi tidak mengubah sumber atau kotak orang lain.
- NTF-FR-002 — Sistem menentukan notifikasi bisnis dalam aplikasi. Gunakan Sonner seperlunya di latar depan tanpa bunyi atau pesan berulang. Izin Push terpisah dari kotak masuk. Retensi otomatis [90 hari](../../shared/FILE_STORAGE.md).

## Penerima dan pemicu

A = Admin, SA = Super Admin, E = Employee, O = Operator. Seluruh jadwal memakai WIB dan konfigurasi efektif.

| Peristiwa | Penerima dan waktu |
|---|---|
| Akun dan login relevan | Pemilik akun terkait, termasuk O untuk keamanan akun sendiri |
| Belum masuk | E wajib yang belum masuk, 15 menit setelah awal kerja |
| Belum pulang | E dengan sesi terbuka, 30 menit setelah akhir kerja |
| Laporan belum dikirim | E wajib, 30 menit sebelum tenggat dan saat tenggat bila masih belum terpenuhi |
| Absensi manual atau koreksi | E terdampak setelah pencatatan |
| Pengajuan izin | A yang berwenang memutuskan saat pengajuan masuk |
| Hasil izin | E pemohon setelah persetujuan atau penolakan |
| Catatan baru atau pembukaan ulang laporan | E pemilik laporan atau kewajiban terkait |
| Perubahan anggota target | E yang ditambah atau dikeluarkan. Pemberitahuan pencabutan tanpa akses ulang ke objek |
| Penugasan, pengalihan atau pencabutan tugas | Penerima baru dan penerima lama yang terdampak sesuai izin, tanpa isi objek bila aksesnya dicabut |
| Tugas belum selesai | Penerima aktif berizin pada H-1, H dan H+1 dari tenggat |
| Tindak lanjut | Penanggung jawab aktif H-1, hari jadwal dan setelah terlambat. Saat dialihkan beri tahu penanggung jawab terdampak sesuai izin |
| Agenda dibuat, berubah atau pengingat | A dan SA yang relevan dengan agenda, termasuk pengingat besok dan hari ini |
| Pemberitahuan manajemen penting | A atau SA sesuai kewenangan atas peristiwa |
| Ekspor rekap selesai | Pemohon A atau SA yang masih berhak, satu kali saat berkas siap |
| Gangguan, kegagalan agregasi, queue, backup parsial atau gagal, integritas dan kapasitas | O saja, deduplikasi per insiden |
| Pengumuman maintenance | Pengguna aktif terdampak termasuk O, banner dan kotak masuk, Push hanya jika berizin |
| Permintaan pemulihan foto | O saat masuk. Pemohon A atau SA berizin saat berhasil, ditolak atau gagal. Tanpa foto atau data privat |
| Pencabutan sesi terpilih | Pemilik akun melalui jalur yang masih sah sesuai kebijakan akun, tanpa mengaktifkan sesi kembali |

NTF-BR-001 — Periksa relevansi sebelum pengiriman. Lewati akun nonaktif, objek arsip, jadwal tertangguh, acara batal, pekerjaan selesai, kewajiban terpenuhi atau dikecualikan, penerima tanpa hak, duplikat dan aksi sendiri yang tidak relevan. Setelah pengingat lewat tenggat yang berlaku, lanjutkan melalui perhatian dasbor tanpa pengulangan tak terbatas.

NTF-BR-002 — Periksa hak lagi saat membuka tautan. Untuk pencabutan hanya sampaikan perubahan akses pribadi. Jangan tampilkan data privat pada layar terkunci. Audit perubahan langganan dan kegagalan otorisasi penting tanpa isi pesan atau token.

## Alur dan kontrak

Peristiwa setelah commit atau jadwal jatuh tempo → seleksi penerima → cegah duplikat → simpan per penerima → perbarui lonceng melalui WebSocket dan kirim Push bila berizin → klik dan validasi tujuan. Lihat [realtime](../../architecture/REALTIME.md) dan [Push](../../architecture/PWA_PUSH.md).

Saat audit tidak ditemukan rute kotak masuk terpusat dalam routes/api.php. [Topbar](../../../frontend_v2/components/layout/topbar.tsx) memakai toast logout. Status NOT_IMPLEMENTED berlaku untuk kotak masuk terpusat.

PROPOSED — REST melalui BFF untuk daftar berhalaman menurut kategori dan status, total belum dibaca, baca satu atau semua, hapus sendiri dan kelola langganan. Representasi memerlukan identitas pemberitahuan, waktu, kategori, ringkasan aman, status baca dan tujuan opsional. Identitas penerima berasal dari sesi. Operasi baca berulang tidak menggandakan perubahan.

## UI dan penerimaan

Pratinjau ringkas desktop, panel seluler aman dengan gulir mandiri. Skeleton saat memuat, kosong sesuai filter, retry tanpa menandai pesan sebagai dibaca. Tujuan kedaluwarsa menjelaskan bahwa akses tidak tersedia.

- NTF-TC-001 — Uji 100 pesan, baca semua, hapus lintas akun ditolak, retensi otomatis dan badge konsisten setelah dua perangkat tersambung kembali.
- NTF-TC-002 — Kirim ulang event yang sama, selesaikan tugas sebelum H+1, arsipkan target dan cabut anggota. Tidak ada duplikat, pengingat usang atau kebocoran detail.
- NTF-TC-003 — Tolak Push, kotak masuk tetap berfungsi. Uji pergantian akun dan agenda tanpa penerima E atau O.

Dependensi MOD-01, MOD-05–10, MOD-14–17, MOD-19, MOD-22–27 dan agenda perusahaan. NEEDS_CLARIFICATION untuk jam pengiriman pengingat berbasis hari dan daftar spesifik peristiwa manajemen penting.

Lihat [GAP-20](../../development/IMPLEMENTATION_GAPS.md) dan [rute Laravel saat audit](../../../backend/routes/api.php).
