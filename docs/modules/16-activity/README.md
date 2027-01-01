# MOD-16 · Aktivitas

APPROVED · PARTIAL · NOT_VERIFIED

Satukan bukti kerja dan riwayat interaksi dari pelanggan, target, tugas atau subtugas. Tanpa judul terpisah dan tanpa menu sidebar khusus.

## Kebutuhan dan data target

- ACT-FR-001 — Wajib jenis dan deskripsi rich text. Jenis tetap Telepon, WhatsApp, Email, Meeting, Kunjungan, Survei, Presentasi, Dokumentasi, Pekerjaan Internal, Lainnya. Waktu kejadian awal sekarang WIB, dapat dimundurkan, dilarang di masa depan. Pisahkan dari waktu pencatatan.
- ACT-FR-002 — Hasil, tindak lanjut, lokasi dan lampiran opsional. Maksimal lima berkas JPEG, PNG, WebP atau PDF masing-masing 5 MiB. Dukung galeri, seret-lepas, kamera langsung dan pratinjau sebelum simpan.

## Aturan dan alur

- ACT-BR-001 — Satu rekaman sumber muncul pada lini masa terkait tanpa menyalin aktivitas. Laporan harian boleh merujuk aktivitas. GPS hanya atas tindakan eksplisit, gunakan layanan geocoding balik yang disetujui dengan koordinat sebagai cadangan.
- ACT-BR-002 — Simpan lampiran privat, periksa izin setiap akses dan jaga bukti historis serta audit. Tolak penghapusan bukti terakhir yang memenuhi syarat pada tugas selesai wajib bukti, termasuk bukti subtugas.

Pilih konteks → periksa izin → isi kejadian → tambahkan opsi → simpan sekali → tampilkan pada lini masa berizin → rujuk bila perlu.

## Izin target

| Aktor | Cakupan |
|---|---|
| Super Admin | Pantau |
| Admin | Kelola aktivitas berizin dan edit karya sendiri selama berwenang, tidak boleh mengubah isi karya E. Boleh menghapus aktivitas E dengan alasan wajib dan tunduk pada perlindungan bukti |
| Employee | Buat pada konteks berizin, termasuk pelanggan milik sendiri atau sebagai anggota target terkait yang berizin. Penulis boleh mengedit selama masih berwenang |
| Operator | Tanpa akses |

## Antarmuka

Lini masa terpusat per tanggal, kejadian terbaru dahulu. Buka hasil dan tindak lanjut bertahap, tampilkan bila ada. Sediakan pratinjau lampiran aksesibel dan aksi sekunder untuk riwayat global.

## Implementasi saat audit dan selisih

ActivityRequest mewajibkan title saat membuat dan memiliki sembilan jenis lama. Batas berkas sesuai target. ManageActivity memakai transaksi termasuk complete_task. ActivityForm masih memperingatkan tugas dapat terbuka bila bukti terakhir dihapus. [GAP-16 dan bukti sumber](../../development/IMPLEMENTATION_GAPS.md).

[Rute Laravel](../../../backend/routes/api.php) di bawah /api · GET/POST activities secara global maupun di bawah customers/{customer}, targets/{target} dan targets/{target}/tasks/{task}. GET/PUT/PATCH/DELETE activities/{id}, GET activities/{id}/attachments/{attachment}.

Dependensi · MOD-10, MOD-13, MOD-14, MOD-15, MOD-17. Lihat [aturan bersama](../../shared/BUSINESS_RULES.md).

## Penerimaan dan regresi

- ACT-TC-001 — Aktivitas subtugas terlihat satu kali per lini masa terkait. Rujukan laporan tidak menggandakan sumber. Tolak waktu mendatang dan akses lampiran setelah hak dicabut.
- ACT-TC-002 — Terima lima berkas tepat batas, tolak berkas keenam atau melebihi batas. Tanpa klik lokasi jangan minta GPS. Uji kegagalan alamat dengan koordinat tetap tersedia.
- ACT-TC-003 — Tolak edit karya E oleh A, hapus tanpa alasan atau hapus bukti terakhir. Dua penghapusan serentak tidak boleh menghilangkan seluruh bukti wajib.

## DOC-02.1 · APPROVED

ACT-BR-003 — TGT-BR-007 melarang perubahan dan penghapusan aktivitas maupun lampiran pada target arsip. Bukti sah tetap berlaku setelah pembukaan kembali sesuai TSK-BR-004.

## NEEDS_CLARIFICATION

Apakah penghapusan pada pekerjaan selesai yang belum diarsipkan diizinkan bila bukti lain masih ada? Bagaimana rujukan laporan ketika akses dicabut atau aktivitas dihapus?

Untuk lampiran target arsip ikuti [siklus bukti](../../architecture/STORAGE.md). Pengarsipan fisik tidak menghapus aktivitas atau membatalkan bukti terakhir.
