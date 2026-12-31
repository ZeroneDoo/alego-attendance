# MOD-17 · Tindak lanjut

APPROVED · PARTIAL · NOT_VERIFIED

Hubungkan jadwal pelanggan, aktivitas dan dasbor tanpa menu mandiri. Penyelesaian tugas tidak bergantung pada penyelesaian tindak lanjut.

## Kebutuhan dan data target

- FLW-FR-001 — Maksimal satu tindak lanjut per aktivitas. Bila diaktifkan, wajib deskripsi dan tanggal, jam opsional. Penanggung jawab awal pembuat aktivitas asal. Simpan riwayat penjadwalan ulang.
- FLW-FR-002 — Notifikasi H-1, hari terjadwal, setelah terlambat dan saat dialihkan. Cegah duplikat dan hentikan pengingat setelah selesai atau dibatalkan.

## Aturan dan alur

- FLW-BR-001 — Status Menunggu, Selesai atau Dibatalkan. Terlambat dihitung dari jadwal dan status Menunggu. Penonaktifan E menjaga tindak lanjut tertunda dan memunculkan peringatan penanggung jawab nonaktif.
- FLW-BR-002 — Penyelesaian wajib melalui aktivitas hasil baru. Aktivitas tersebut boleh memulai tindak lanjut berikutnya.

```mermaid
stateDiagram-v2
 [*] --> Menunggu: Aktifkan dari aktivitas
 Menunggu --> Menunggu: Jadwal ulang atau alihkan
 Menunggu --> Dibatalkan: Batalkan
 Menunggu --> Selesai: Aktivitas hasil tersimpan
 Selesai --> [*]
```

## Izin target

| Aktor | Cakupan |
|---|---|
| Super Admin | Pantau sesuai akses aktivitas |
| Admin | Alihkan ke E berwenang |
| Employee | Penanggung jawab berizin mencatat hasil. Hak rinci jadwal ulang dan pembatalan perlu keputusan |
| Operator | Tanpa akses bisnis |

## Antarmuka

Bagian opsional di form aktivitas, informasi di lini masa, aksi Catat hasil, Jadwal ulang dan Batalkan. Tampilkan agenda mendatang di dasbor, filter di riwayat aktivitas dan peringatan pengguna nonaktif.

## Implementasi saat audit dan selisih

ActivityRequest menerima follow_up_date dan follow_up_notes opsional. CrmAnalyticsRepository memakai tanggal terisi serta konteks yang masih terlihat. Jalur ini belum membedakan status selesai dan batal. [GAP-17 dan bukti sumber](../../development/IMPLEMENTATION_GAPS.md).

[Rute Laravel](../../../backend/routes/api.php) di bawah /api · Gunakan kontrak aktivitas MOD-16 saat ini. GET crm/analytics/upcoming dengan kind follow_ups atau overdue_follow_ups. Tidak ditemukan rute khusus penyelesaian di routes/api.php.

Dependensi · MOD-03, MOD-13, MOD-14, MOD-15, MOD-16, MOD-18, MOD-19, MOD-20. Lihat [aturan bersama](../../shared/BUSINESS_RULES.md).

## Penerimaan dan regresi

- FLW-TC-001 — Tolak tindak lanjut kedua. Gagal menyimpan hasil harus mempertahankan Menunggu. Hasil sukses menutup jadwal awal dan boleh membentuk jadwal baru.
- FLW-TC-002 — Ubah jadwal dan alihkan setelah E nonaktif. Histori tetap ada, pengiriman ulang tidak menggandakan pengingat dan status terminal menghentikannya. Tugas tetap dapat selesai terpisah.

## DOC-02.1 · APPROVED

FLW-BR-003 — Tangguhkan tindak lanjut tertunda terkait target arsip beserta pengingatnya tanpa mengubah sejarah. Saat dipulihkan lanjutkan yang masih memenuhi syarat. Jadwal pelanggan independen tetap berjalan.

FLW-TC-003 — Arsipkan lalu pulihkan target. Pastikan jadwal terkait berhenti dan dilanjutkan tanpa duplikat, sementara jadwal pelanggan independen tetap aktif.

## NEEDS_CLARIFICATION

Kapan terlambat jika tanpa jam dan siapa boleh membatalkan atau menjadwal ulang? Bagaimana bila pembuat adalah Admin?
