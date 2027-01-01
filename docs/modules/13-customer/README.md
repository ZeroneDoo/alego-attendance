# MOD-13 · Pelanggan

APPROVED · PARTIAL · NOT_VERIFIED

Kelola prospek, pelanggan, kontak dan relasi kegiatan perusahaan. Otomasi penjualan di luar cakupan.

## Kebutuhan dan data target

- CUS-FR-001 — Kode otomatis unik dan stabil CUS0001. Wajib nama dan satu kategori. Telepon, email, situs web, alamat, kota, provinsi, URL Google Maps dan catatan opsional.
- CUS-FR-002 — Dukung beberapa PIC dengan satu utama. Simpan nama, jabatan, WhatsApp dan email per PIC. Bedakan Prospek, Dihubungi, Mitra dan Tidak Aktif dari status arsip.

## Aturan dan alur

- CUS-BR-001 — Pisahkan Created By permanen dari Owner saat ini. E pembuat otomatis pemilik. A dapat menunjuk dan memindahkan pemilik ke E. Arsip karyawan tidak memaksa transfer.
- CUS-BR-002 — Peringatkan kemiripan nama ternormalisasi, telepon, email atau kombinasi nama dan kota. Pengguna berizin boleh melanjutkan.
- CUS-BR-003 — Saat ada target aktif, peringatkan tetapi izinkan arsip. Jaga relasi dan izinkan target lama berjalan hingga selesai. Jangan izinkan pelanggan arsip dipilih untuk target baru.

Isi data → periksa duplikat → konfirmasi bila perlu → tetapkan pemilik → kelola kontak dan relasi → arsip atau pulihkan.

## Izin target

| Aktor | Cakupan |
|---|---|
| Super Admin | Pantau seluruh pelanggan |
| Admin | Kelola seluruh pelanggan, transfer dan pulihkan |
| Employee | Baca direktori dan ringkasan aktivitas berizin. Buat dan kelola milik saat ini. Pemilik atau anggota target terkait yang berizin dapat mencatat aktivitas. Pulihkan hanya sebagai pemilik sah aktif sesuai izin |
| Operator | Tanpa akses |

## Antarmuka

Breadcrumb, tab Pelanggan dan Kategori sesuai izin, cari, filter, DataTable responsif dan kartu seluler. Ringkas status hubungan. Halaman detail bertab Ringkasan, Kontak, Aktivitas dan Target. Sediakan tautan wa.me dan Maps eksternal. Periksa izin khusus untuk detail aktivitas dan lampiran.

## Implementasi saat audit dan selisih

ManageCustomers memakai PLG- dengan ULID dan created_by untuk akses E. CustomerRequest menerima pic tunggal dan prospect, active, inactive. CustomerRepository membandingkan name_key atau whatsapp. Konfirmasi duplikat sudah ada, cakupan pemeriksaan dan kepemilikan perlu diperluas. [GAP-13 dan bukti sumber](../../development/IMPLEMENTATION_GAPS.md).

[Rute Laravel](../../../backend/routes/api.php) di bawah /api · GET/POST customers, GET/PUT customers/{id}, GET customers/{id}/logo, POST customers/{id}/{action} untuk archive atau restore.

Dependensi · MOD-02, MOD-03, MOD-12, MOD-14, MOD-16. Lihat [aturan bersama](../../shared/BUSINESS_RULES.md).

## Penerimaan dan regresi

- CUS-TC-001 — Transfer dari E1 ke E2. E1 tetap pembuat dan kehilangan edit atas dasar kepemilikan, E2 dapat mengedit. Uji restore arsip dan Sampah oleh Admin dan E2 aktif. Tolak E1 meski aktif kembali, E lain, SA dan O melalui URL langsung. Saat E2 nonaktif hanya Admin boleh memulihkan. Periksa pembuat, pemilik terakhir, transfer, kontak, relasi dan audit tetap utuh.
- CUS-TC-002 — Uji email sama, nama serupa dan konfirmasi berizin. Ganti PIC utama tanpa dua utama. Pengguna direktori tanpa izin detail tidak dapat mengunduh berkas.
- CUS-TC-003 — Arsipkan pelanggan bertarget aktif. Target lama tetap dapat selesai, target baru menolak pelanggan tersebut. Pemulihan menjaga kode.

## DOC-02.1 · APPROVED

CUS-BR-004 — Hanya Admin boleh mengalihkan pemilik pelanggan. Pertahankan pembuat dan riwayat. Menautkan pelanggan ke target tidak memindahkan kepemilikan. Arsip pemilik tidak mengalihkan otomatis.

## NEEDS_CLARIFICATION

Bagaimana menyajikan riwayat pemilik dan mempertahankan kode lama? Apakah PIC pertama wajib?

## DOC-03.1 · APPROVED

CUS-BR-005 — Aktivasi kembali karyawan tidak mengembalikan kepemilikan yang telah dialihkan. Saat memulihkan pelanggan dari arsip atau Sampah, pertahankan pemilik sah terakhir dan sejarah kepemilikan. Peringatkan bila pemilik nonaktif. Admin boleh menunjuk pemilik baru. Admin dapat memulihkan pelanggan yang memenuhi syarat. Employee hanya bila pemilik sah aktif dan berizin. Pembuat lama kehilangan hak setelah transfer kecuali memiliki otorisasi sah tersendiri. Jika pemilik nonaktif, hanya Admin menangani pemulihan dan penunjukan ulang bila perlu. Tolak Employee lain, Super Admin (pantau sesuai izin) dan Operator. Jaga relasi bisnis dan jejak audit.
