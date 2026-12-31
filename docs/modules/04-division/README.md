# MOD-04 · Divisi

APPROVED · PARTIAL · NOT_VERIFIED

Kelola keanggotaan organisasi tanpa master jabatan atau kewajiban kode divisi.

## Target

- DIV-FR-001 — Nama wajib unik tanpa membedakan kapitalisasi, deskripsi opsional, status aktif atau arsip. Hitung otomatis anggota aktif.
- DIV-BR-001 — Transfer seluruh anggota aktif sebelum arsip selesai. Pertahankan nama dan keanggotaan terdahulu dalam laporan. Audit perubahan.

## Alur dan akses

Edit E untuk transfer tunggal atau pilih tujuan massal saat arsip → cek sisa anggota aktif → arsip → pulihkan bila diperlukan.

| Aktor | Aksi dan cakupan |
|---|---|
| SA dan A | Kelola semua divisi, transfer dan pulihkan |
| E dan O | Tanpa pengelolaan |

## Data dan antarmuka

Daftar menampilkan nama, deskripsi, jumlah aktif dan status. Saat arsip tampilkan pilihan transfer massal.

## Implementasi dan kontrak saat audit

DeleteDivisionUseCase memanggil repository delete dan mencatat division.deleted. Resource divisions tidak menyediakan aksi restore eksplisit. [Rute Laravel](../../../backend/routes/api.php) · GET/POST divisions, PUT/DELETE divisions/{division}

Dependensi · MOD-02, MOD-03. [Aturan bersama](../../shared/BUSINESS_RULES.md)

## Selisih dan keputusan terbuka

[GAP-04](../../development/IMPLEMENTATION_GAPS.md) · Sediakan arsip dan pemulihan dengan transfer massal serta riwayat nama dan anggota.

Bagaimana menangani benturan nama saat pemulihan?

## Penerimaan dan kasus batas

DIV-TC-001 menguji DIV-FR-001 dan DIV-BR-001. Tolak nama berbeda kapitalisasi saja. Coba arsip dengan satu anggota tersisa, lalu pindahkan semua dan pulihkan. Laporan lama tetap memakai nama sebelumnya.
