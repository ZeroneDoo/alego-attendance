# MOD-23 · Profil dan preferensi

APPROVED · PARTIAL · NOT_VERIFIED

Kelola identitas pribadi dan akses perangkat melalui dropdown avatar kanan atas untuk seluruh peran terautentikasi. Tanpa menu profil di sidebar. Gunakan Bahasa Indonesia, Asia/Jakarta dan tema terang emerald. Mode gelap ON_HOLD.

## Hak, data dan target

- PRF-BR-001 — Semua peran dapat mengubah telepon sendiri. Nama resmi Employee hanya baca bagi dirinya. Kode kerja, divisi, jabatan dan data kepegawaian hanya baca di profil. Admin dan Super Admin mengelola data resmi E sesuai izin. Perubahan nama tampilan akun administratif dan email melalui pengelolaan akun berwenang. Pertahankan pemulihan dan perlindungan Super Admin tunggal menurut [MOD-01](../01-authentication/README.md).
- PRF-FR-001 — Profil Saya menampilkan foto yang diberikan manual atau inisial. Jangan impor, sinkronkan atau tampilkan otomatis foto Google. Login Google tidak boleh menimpa avatar Alego. Pemilik mengunggah, mengganti atau menghapus avatar sendiri. Avatar E dapat dikelola E terkait, Admin dan Super Admin.
- PRF-BR-002 — Validasi JPEG, PNG atau WebP maksimal 2 MB. Sediakan potong persegi 1:1, zoom, pratinjau dan hasil maksimal 512×512. Pertahankan foto lama jika gagal. Bersihkan berkas lama secara aman setelah penggantian sukses, sinkronkan tampilan berizin dan gunakan inisial saat gambar rusak tanpa meminta URL gagal berulang.
- PRF-FR-002 — Keamanan menampilkan login berhasil terakhir milik sendiri tanpa membuka audit pusat. Untuk akun yang memenuhi syarat, verifikasi sandi kini dan konfirmasi sandi baru. Setelah sukses cabut sesi lain, pertahankan sesi kini yang terverifikasi bila sesuai. Jelaskan autentikasi Google bagi akun khusus Google tanpa menampilkan perubahan sandi lokal. Operator selalu Google saja.
- PRF-FR-003 — Perangkat menampilkan sesi aktif, penanda sesi ini, browser, sistem operasi dan aktivitas terakhir. Cabut satu sesi atau seluruh sesi lain. Cabut juga akses API, WebSocket dan Push terkait. Konfirmasi keluar dengan AlertDialog.
- PRF-FR-004 — Notifikasi memuat status izin, aktivasi Web Push opsional per perangkat, tes, nonaktifkan langganan, petunjuk browser tidak didukung serta [panduan instalasi](../../architecture/PWA_PUSH.md). Sediakan aksi instalasi di profil dan dropdown, sembunyikan saat standalone.

## Alur dan keamanan

Avatar → pilih bagian → periksa hak dan input → simpan atau konfirmasi pencabutan → sinkronkan sesi dan tampilan terkait. Audit perubahan penting serta pencabutan tanpa sandi, token, endpoint Push atau isi foto. Identifikasi perangkat hanya dalam cakupan sesi pemilik. Periksa kepemilikan di server pada setiap operasi.

Bagian responsif dengan label aksesibel, fokus kembali setelah dialog, area potong dapat dioperasikan dengan keyboard dan sentuhan. Skeleton per bagian, pesan bila belum ada perangkat lain, galat per kolom dan retry aman. Bedakan izin ditolak dari browser tanpa dukungan.

## Kontrak dan keadaan saat audit

GET /api/auth/me dan POST /api/auth/logout sudah ada. POST /api/auth/password dibatasi Super Admin di rute. [ChangePassword](../../../backend/app/Http/Controllers/API/Auth/ChangePassword.php) memeriksa mode identitas, sandi kini dan konfirmasi. [Topbar](../../../frontend_v2/components/layout/topbar.tsx) memiliki aksi logout dan tautan ganti sandi bersyarat. [UpdateEmployeeRequest](../../../backend/app/Http/Requests/Employee/UpdateEmployeeRequest.php) memvalidasi avatar pada pembaruan karyawan. Ini belum membuktikan profil mandiri dan pencabutan lintas kanal.

PROPOSED — Pembacaan profil pribadi, perubahan terbatas telepon dan avatar, daftar sesi dengan identitas aman, pencabutan sesi dan pengaturan Push melalui BFF. Gunakan identitas sesi terverifikasi dan jangan kembalikan token. Bentuk endpoint dan pemetaan sesi NextAuth ke akses Laravel masih harus dirancang.

## Penerimaan dan regresi

- PRF-TC-001 — Login Google berulang sebelum dan sesudah unggah, foto tetap manual. Tolak ukuran atau tipe salah. Uji gambar rusak, hapus dan kegagalan penggantian tanpa kehilangan foto lama.
- PRF-TC-002 — Tolak perubahan nama resmi oleh E dan pencabutan perangkat orang lain. Uji dua perangkat, ganti sandi, pastikan akses lain terputus termasuk kanal dan Push. Operator tidak memiliki aksi sandi lokal.
- PRF-TC-003 — Uji izin ditolak, tes Push, nonaktifkan dan standalone. Tanpa instalasi akses inti tetap tersedia.

Dependensi MOD-01–03, MOD-20 dan MOD-21. NEEDS_CLARIFICATION untuk pemetaan sesi lama yang belum memiliki informasi perangkat.

Lihat [GAP-23](../../development/IMPLEMENTATION_GAPS.md) dan [rute Laravel saat audit](../../../backend/routes/api.php).

## DOC-03.1 · Pencabutan sesi APPROVED

PRF-BR-003 — Server memutuskan akses. Terapkan cakupan berikut pada semua jalur.

| Kejadian | Sesi yang dicabut |
|---|---|
| Keluar biasa | Hanya sesi kini |
| Keluar perangkat lain | Semua kecuali sesi kini yang terverifikasi |
| Ubah sandi mandiri | Verifikasi kredensial saat ini. Cabut sesi lain, jaga sesi terverifikasi bila sesuai |
| Reset administratif, perubahan peran, deaktivasi atau arsip | Seluruh sesi |
| [Operator](../24-application-usage/README.md) | Tepat satu sesi yang dipilih dan diizinkan. Alasan, konfirmasi dan audit wajib. Lindungi SA tunggal |

Periksa sesi NextAuth, token Sanctum dan izin BFF, putus akses WebSocket dan cabut subscription Push yang terkait. Bersihkan cache akun pada klien terdampak. Perangkat offline harus memvalidasi ulang sebelum menampilkan data atau mengirim permintaan saat tersambung. Jangan mengandalkan kedaluwarsa JWT atau penerimaan event.

PRF-TC-004 — Cabut satu dari dua perangkat saat offline, sambungkan ulang dan uji REST, kanal serta Push ditolak. Perangkat lain tetap aktif. Ulangi setelah reset administratif dan pastikan keduanya ditolak.
