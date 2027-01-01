# MOD-01 · Autentikasi dan akun

APPROVED · PARTIAL · NOT_VERIFIED

Batasi akses ke akun internal. Pendaftaran publik dilarang.

## Target

- AUTH-FR-001 — Bootstrap saat deployment membuat satu SA. Buat akun E bersama karyawan. E memakai Google dan sandi opsional, O memakai Google dengan email terdaftar. Izinkan sesi aktif di beberapa perangkat dan pemulihan sandi lewat email serta bantuan pengelola berwenang.
- AUTH-BR-001 — Tolak SA tambahan, penghapusan, penonaktifan atau perubahan peran SA tunggal. Nonaktifkan akun dengan mencabut seluruh sesi dan menjaga riwayat. SA, A dan O tanpa profil Employee. SA dan A tanpa divisi, jabatan atau kewajiban absensi dan laporan pribadi.

## Alur dan akses

Bootstrap → pengelola mendaftarkan identitas → login → validasi status setiap sesi → pencabutan saat nonaktif.

| Aktor | Aksi dan cakupan |
|---|---|
| SA | Buat dan kelola A, E, O |
| A | Kelola E dan O |
| Semua | Profil dan sesi sendiri |

## Data dan antarmuka

Identitas, email, peran, status dan sesi. Buka [profil pribadi](../23-profile-preferences/README.md) melalui dropdown avatar kanan atas. Foto Google tidak boleh mengisi atau menimpa avatar Alego. Pisahkan administrasi akun dari Master Data.

## Implementasi dan kontrak saat audit

[Mode identitas](../../architecture/AUTHENTICATION.md) hybrid membatasi E pada Google dan formulir karyawan masih mencakup A. [Rute Laravel](../../../backend/routes/api.php) · POST auth/login, POST internal/auth/google/exchange, GET auth/me

Dependensi · MOD-02, MOD-03. [Aturan bersama](../../shared/BUSINESS_RULES.md)

## Selisih dan keputusan terbuka

[GAP-01](../../development/IMPLEMENTATION_GAPS.md) · Pisahkan akun administratif, dukung O terkelola, sandi opsional E dan pemulihan. Verifikasi proteksi bootstrap dan pencabutan menyeluruh.

Siapa yang boleh membantu pemulihan tiap peran?

## Penerimaan dan kasus batas

AUTH-TC-001 menguji AUTH-FR-001 dan AUTH-BR-001. Coba membuat SA kedua dan mengubah SA terakhir, keduanya ditolak. Nonaktifkan E dengan dua sesi, kedua perangkat kehilangan akses dan histori tetap ada.

Pencabutan sesi lintas perangkat mengikuti [PRF-BR-003](../23-profile-preferences/README.md), termasuk reset administratif dan perubahan peran.

## Implementasi IMP-01A

Pemetaan hybrid tetap SA dengan kredensial dan A/O/E dengan Google. Akun A/O dapat masuk tanpa Employee. Tolak pencocokan email ambigu, pertahankan ID dan subject. E tanpa profil lengkap tetap mendapat status profil belum siap dan akses operasional dibatasi. [Hasil pengujian](../../PROGRESS.md#imp-01a-identity) belum mencakup fitur pemulihan 01D.

## Implementasi IMP-01B

Bootstrap tetap membuat SA pada instalasi baru. [Migrasi](../../../backend/database/migrations/2026_12_28_000001_protect_super_admin.php) mengizinkan tabel kosong sebelum bootstrap, membatasi SA ke satu baris dan melindungi ID, peran, status aktif serta keberadaannya. Pemulihan SA lama yang nonaktif tetap melalui prosedur CLI terotorisasi. Saat pengelola menonaktifkan E, pembaruan akun mencabut seluruh token. Pemeriksaan Sanctum juga menolak akun nonaktif. [Batas bukti lokal](../../PROGRESS.md#imp-01b-lifecycle).
