# MOD-02 · Peran dan izin

APPROVED · PARTIAL · NOT_VERIFIED

Batasi setiap tindakan menurut peran tetap. Tidak ada UI pengaturan izin dinamis.

## Target

- RBAC-FR-001 — Terapkan [matriks lengkap](../../shared/RBAC_MATRIX.md) pada navigasi, aksi dan sumber daya termasuk pemulihan.
- RBAC-BR-001 — Hanya O dapat membaca Audit Trail. Hak teknis tidak memberi akses bebas ke isi privat. A tidak menerima target atau tugas.

## Alur dan akses

Autentikasi → cek peran → cek kepemilikan atau penugasan → izinkan atau tolak.

| Aktor | Aksi dan cakupan |
|---|---|
| SA | Kendali perusahaan dan pemantauan |
| A | Operasi perusahaan |
| E | Pribadi dan objek berizin |
| O | Teknis saja |

## Data dan antarmuka

Gunakan identitas, peran dan relasi objek untuk menyaring menu dan aksi. Validasi ulang di server.

## Implementasi dan kontrak saat audit

User::ROLES memuat empat peran. User hanya memberi A pengelolaan E. ManageCustomers mengizinkan SA memulihkan pelanggan. [Rute Laravel](../../../backend/routes/api.php) · GET auth/me dan middleware role per rute

Dependensi · MOD-01, MOD-03. [Aturan bersama](../../shared/BUSINESS_RULES.md)

## Selisih dan keputusan terbuka

[GAP-02](../../development/IMPLEMENTATION_GAPS.md) · Selaraskan hak pengelolaan O, pemulihan dan pemantauan SA di seluruh operasi.

Bagaimana akses pemulihan ketika pembuat sudah diarsipkan selain jalur Admin?

## Penerimaan dan kasus batas

RBAC-TC-001 menguji RBAC-FR-001 dan RBAC-BR-001. Uji akses langsung SA ke audit dan aksi tulis O pada pelanggan, keduanya ditolak. Uji pemulihan pelanggan milik E lain harus ditolak.
