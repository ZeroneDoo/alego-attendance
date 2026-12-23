# Phase 4.7B.2.1 · Remediasi keamanan backend

18 Desember 2026 · Development tetap dual. Pengguna telah mengonfirmasi keberhasilan Google nyata sebelum pembaruan. Konfirmasi ini tidak menyebut cakupan role atau recovery. Tidak ada perubahan pada 32 aturan bisnis.

## A dan B · Audit dan keputusan versi

Composer 2.4.1, PHP 8.3.35. Audit lock baru cocok dengan 82 ID pada [audit awal](SECURITY_AUDIT_4_7B_1.md) yang memuat dampak, tingkat risiko dan tautan per ID. Sebanyak 80 runtime dan 2 dev. Advisory pada versi terpasang tidak selalu membuktikan jalur eksploitasi aplikasi. Periksa rentang di bawah terhadap versi awal. Semua kandidat dihitung ulang dari [metadata Packagist](https://packagist.org/apidoc) dan diuji dengan resolver.

- [JSON DoS](https://github.com/laravel/framework/security/advisories/GHSA-8h64-cpq2-9h2g) memengaruhi request Laravel termasuk sebelum login. Patch 12.74.0 termuat dalam 12.77.0. [Sanctum](https://github.com/laravel/framework/security/advisories/GHSA-vfxr-r8f8-gfmp) memerlukan evaluasi awal guard dalam definisi relasi eager-load. Pola itu tidak ditemukan di model dan rute terlindungi memakai middleware. Perbaikan framework sejak 12.73.0 ikut dipasang. Sanctum 4.3.3 dan firebase/php-jwt 7.3.1 tidak dilaporkan audit dan tetap sama.
- [FileBag multipart](https://symfony.com/cve-2026-149603) relevan dengan avatar dan bukti absensi. Patch HttpFoundation dipilih meski akses arbitrer pada jalur aplikasi belum dibuktikan. Guzzle dipakai untuk JWKS beralamat tetap tanpa redirect. Kondisi proxy produksi tidak disimpulkan dari pengujian lokal.
- Pin sementara minimal untuk 14 paket terdampak. Resolver menolak promises 2.6.0 dan kandidat psr7 2.13.4 karena Guzzle 7.19.1 mensyaratkan ^2.6.2 dan ^2.13.8. Hanya promises ditambahkan ke daftar update. Dry-run dan instalasi --no-plugins --no-scripts menghasilkan 15 update, tanpa paket masuk atau keluar. Tidak ada perubahan composer.json atau batas PHP ^8.2, framework ^12.0, Pint ^1.13. Versi dan referensi dist vendor cocok dengan lock. Platform lulus dan validate hanya memperingatkan pin presisi JWT.

| Paket | Awal | Akhir | Lingkup | Relasi |
|---|---|---|---|---|
| guzzlehttp/guzzle | 7.16.1 | 7.19.1 | runtime | transitif |
| guzzlehttp/promises | 2.6.0 | 2.6.2 | runtime | transitif |
| guzzlehttp/psr7 | 2.13.2 | 2.13.8 | runtime | transitif |
| laravel/framework | v12.70.2 | v12.77.0 | runtime | langsung |
| league/commonmark | 2.10.7 | 2.10.9 | runtime | transitif |
| nesbot/carbon | 3.15.1 | 3.15.2 | runtime | transitif |
| symfony/error-handler | v7.4.22 | v7.4.27 | runtime | transitif |
| symfony/http-foundation | v7.4.22 | v7.4.27 | runtime | transitif |
| symfony/http-kernel | v7.4.22 | v7.4.27 | runtime | transitif |
| symfony/mailer | v7.4.22 | v7.4.27 | runtime | transitif |
| symfony/mime | v7.4.22 | v7.4.27 | runtime | transitif |
| symfony/routing | v7.4.22 | v7.4.27 | runtime | transitif |
| vlucas/phpdotenv | v5.8.0 | v5.8.1 | runtime | transitif |
| laravel/pint | v1.32.1 | v1.32.2 | dev | langsung |
| symfony/yaml | v7.4.22 | v7.4.23 | dev | transitif |

## C dan D · Bukti regresi

- SQLite in-memory Feature 50 tes, 45 lulus dan 5 khusus MySQL dilewati, 767 asersi. MySQL 8.0.30 terpisah di loopback 19361 menjalankan GoogleTest, AccountTest dan konkurensi absensi (15 tes, 366 asersi), lalu race Daily Report (1 tes, 19 asersi). Semua lulus. Termasuk klaim RSA sintetis, replay, sesi multi-perangkat, batas waktu, revokasi, mode Google-only terisolasi, recovery dan rollback audit, RBAC, profil, privasi foto, batas ukuran dan GPS, PNG/WebP, transaksi, deadline, histori, catatan dan jadwal. Tidak menemukan perubahan kontrak yang dicakup tes. Kualitas visual watermark tidak diperiksa manual.
- TypeScript, ESLint auth/accounts/identity, build produksi dan 30 tes Node lulus. Harness Next memperingatkan next start pada output standalone. Deployment standalone tidak diuji.
- Chrome headless, NextAuth dan BFF nyata, Laravel dengan JWKS dan penyedia OIDC sintetis, akun fiktif serta MySQL uji. Keempat role berhasil, akun tak terdaftar ditolak, logout satu sesi, login Credentials, perpindahan Admin ke Operator, izin akun, penggantian email dan revokasi dua sesi lulus. Fetch browser ke BFF menguji pembuatan dan arsip profil, JPEG sintetis serta kirim laporan (pembuatan 201), monitoring Admin/Super Admin 200. Tidak mencakup kamera fisik atau semua interaksi form. Layanan sementara dihentikan.

## E · Keputusan dan tindak lanjut

| Severity | Awal | Akhir |
|---|---:|---:|
| High | 12 | 0 |
| Medium | 55 | 0 |
| Low | 15 | 0 |
| Total | 82 | 0 |

Audit lock dan audit akhir paket terpasang mengembalikan 0 advisory. Tidak ada sisa temuan Composer untuk pengecualian. Hasil terbatas pada basis advisory saat audit. Siap ditinjau di 4.7B.3, tetap dual hingga persetujuan.

1. Ulangi [login Google nyata](ARCHITECTURE.md#uji-manual-development-47b1) setelah patch di http://localhost:3000/login untuk empat role. Periksa akses, tautan, login terakhir, logout dan login ulang. Jangan catat token, cookie atau kode callback.
2. Uji recovery hanya dengan Super Admin khusus uji dan izin server. Pastikan Super Admin aktif lain sudah berhasil login dan tetap tersedia. Hentikan bila satu-satunya akun berfungsi akan terdampak. Pastikan alamat pengganti unik, dikuasai tim uji dan diizinkan OAuth. Simpan sesi uji lama untuk memeriksa revokasi.
3. Dari backend jalankan `php artisan alego:recover-super-admin ID --replace-email` dengan ID numerik akun uji. Masukkan email lama, email pengganti dua kali, cocokkan ID sebelum kedua konfirmasi. Periksa audit, reset tautan, penolakan sesi lama dan identitas lama, lalu OAuth normal dengan alamat baru, role, ID tetap, tautan dan login ulang. Tidak ada recovery pribadi dalam fase ini.
4. Rollback hanya jika diperlukan dengan persetujuan. Batasi akses karena rollback membuka kembali risiko lama. Simpan keadaan terkini, cocokkan perubahan pengguna, lalu pulihkan pasangan file dari %LOCALAPPDATA%\Alego\Backups\composer-47b21 pada workspace terkontrol. Jalankan `composer --no-plugins --no-scripts install --prefer-dist`, periksa platform, audit, ulangi regresi dan tahan cutover. Tidak perlu rollback database atau mengubah mode.

## Rentang terdampak sebelum patch

- [PKSA-m2sm-vwsc-j9wy](https://github.com/guzzle/guzzle/security/advisories/GHSA-jxpx-53gf-mvvw) guzzlehttp/guzzle (high) `>=7.0.0,<7.19.1|>=8.0.0,<8.8.1`
- [PKSA-3vmw-783p-b41f](https://github.com/guzzle/guzzle/security/advisories/GHSA-q8xj-qg45-4pvq) guzzlehttp/guzzle (low) `<7.17.4|>=8.0.0,<8.6.4`
- [PKSA-qbjw-g7cw-56zd](https://github.com/guzzle/guzzle/security/advisories/GHSA-fhrc-5gm6-wm85) guzzlehttp/guzzle (low) `>=7.3.0,<7.17.1|>=8.0.0,<8.6.1`
- [PKSA-3rbx-zm6m-g9fw](https://github.com/guzzle/guzzle/security/advisories/GHSA-q8h8-pjjq-cq2h) guzzlehttp/guzzle (medium) `<7.16.5|>=8.0.0,<8.5.4`
- [PKSA-ts7w-qjfc-3p2g](https://github.com/guzzle/guzzle/security/advisories/GHSA-hpvq-6rrx-pc47) guzzlehttp/guzzle (medium) `<7.16.3`
- [PKSA-w3q2-571g-f8mk](https://github.com/guzzle/guzzle/security/advisories/GHSA-gqx6-m769-3x35) guzzlehttp/guzzle (low) `<7.16.3|>=8.0.0,<8.5.2`
- [PKSA-hrz5-55gq-w5ft](https://github.com/guzzle/psr7/security/advisories/GHSA-jwvc-hj95-82hh) guzzlehttp/psr7 (medium) `<2.13.4`
- [PKSA-t3j2-z489-s8s7](https://github.com/laravel/framework/security/advisories/GHSA-4829-mfp9-g3rr) laravel/framework (medium) `>=13.0.0,<13.46.0|<12.77.0`
- [PKSA-3hwq-8887-7jyg](https://github.com/laravel/framework/security/advisories/GHSA-mgcq-m6gm-6rf9) laravel/framework (medium) `<12.76.0|>=13.0.0,<13.46.0`
- [PKSA-5dj2-fd25-jhbd](https://github.com/laravel/framework/security/advisories/GHSA-95r9-r7qm-3h5q) laravel/framework (medium) `<12.76.0|>=13.0.0,<13.46.0`
- [PKSA-wc5q-4dzj-9kcd](https://github.com/laravel/framework/security/advisories/GHSA-584h-q53v-xhgf) laravel/framework (medium) `<12.76.0|>=13.0.0,<13.46.0`
- [PKSA-xdzw-wz88-g4fr](https://github.com/laravel/framework/security/advisories/GHSA-ghf7-h74p-xxrm) laravel/framework (medium) `<12.76.0|>=13.0.0,<13.46.0`
- [PKSA-h3t8-9js4-fnmt](https://github.com/laravel/framework/security/advisories/GHSA-fm9p-5jp3-v552) laravel/framework (medium) `<12.76.0|>=13.0.0,<13.46.0`
- [PKSA-831d-m9yh-dqkh](https://github.com/laravel/framework/security/advisories/GHSA-58jq-583v-r2jw) laravel/framework (low) `>=13.0.0,<13.44.1|>=12.14.1,<12.74.0`
- [PKSA-8xww-thk8-8pd2](https://github.com/laravel/framework/security/advisories/GHSA-c7rh-m4h3-jw44) laravel/framework (medium) `<12.75.0|>=13.0.0,<13.45.0`
- [PKSA-72qz-99bg-gc1h](https://github.com/laravel/framework/security/advisories/GHSA-jrc9-gpx2-4p3r) laravel/framework (medium) `<12.75.0|>=13.0.0,<13.45.0`
- [PKSA-9k58-88tz-n56v](https://github.com/laravel/framework/security/advisories/GHSA-w89r-9vfr-qfrm) laravel/framework (medium) `<12.75.0|>=13.0.0,<13.45.0`
- [PKSA-7567-ypy7-f3yn](https://github.com/laravel/framework/security/advisories/GHSA-c25c-x5r7-2v5m) laravel/framework (high) `<12.74.0|>=13.0.0,<13.44.1`
- [PKSA-ckqv-7yzv-gvdp](https://github.com/laravel/framework/security/advisories/GHSA-vfxr-r8f8-gfmp) laravel/framework (medium) `<12.73.0`
- [PKSA-sr9t-nhyt-2gqs](https://github.com/laravel/framework/security/advisories/GHSA-ch34-gjmh-c4hp) laravel/framework (medium) `<12.73.0|>=13.0.0,<13.43.0`
- [PKSA-16fm-tg19-kz9f](https://github.com/laravel/framework/security/advisories/GHSA-h84h-g58v-xg2h) laravel/framework (medium) `<12.73.0|>=13.0.0,<13.43.0`
- [PKSA-4zx3-v5y3-4kd2](https://github.com/laravel/framework/security/advisories/GHSA-hxc4-wvjf-r59p) laravel/framework (medium) `<12.73.0|>=13.0.0,<13.43.0`
- [PKSA-c3qv-pyjx-rn63](https://github.com/laravel/framework/security/advisories/GHSA-hv67-wfqj-w9xv) laravel/framework (medium) `<12.73.0|>=13.0.0,<13.43.0`
- [PKSA-zqv1-wb2k-m778](https://github.com/laravel/framework/security/advisories/GHSA-cgwv-q695-mj8g) laravel/framework (medium) `<12.73.0|>=13.0.0,<13.43.0`
- [PKSA-nrwf-drgv-dtyn](https://github.com/laravel/framework/security/advisories/GHSA-wwq3-m3j5-wv66) laravel/framework (medium) `<12.73.0|>=13.0.0,<13.43.0`
- [PKSA-3x2y-3rbt-8qtd](https://github.com/laravel/framework/security/advisories/GHSA-9966-43cq-4mpr) laravel/framework (medium) `<12.73.0|>=13.0.0,<13.43.0`
- [PKSA-zz6c-99qn-3hnd](https://github.com/laravel/framework/security/advisories/GHSA-5xc4-gpwg-p8wq) laravel/framework (low) `<12.73.0|>=13.0.0,<13.43.0`
- [PKSA-2jm5-zg8t-gmsk](https://github.com/laravel/framework/security/advisories/GHSA-559m-v249-7qw2) laravel/framework (medium) `<12.73.0|>=13.0.0,<13.43.0`
- [PKSA-qvhs-ry2j-51w5](https://github.com/laravel/framework/security/advisories/GHSA-6pxv-c29g-cc5h) laravel/framework (medium) `<12.73.0|>=13.0.0,<13.43.0`
- [PKSA-nbbk-znnv-3y2b](https://github.com/laravel/framework/security/advisories/GHSA-cq3g-fj94-c8p3) laravel/framework (medium) `<12.73.0|>=13.0.0,<13.43.0`
- [PKSA-ttj4-387d-f4dg](https://github.com/laravel/framework/security/advisories/GHSA-v5ch-g375-82r6) laravel/framework (medium) `<12.72.0|>=13.0.0,<13.41.0`
- [PKSA-z7tc-rpn4-1cc2](https://github.com/laravel/framework/security/advisories/GHSA-6rv8-qj5v-p8ch) laravel/framework (medium) `<12.72.0|>=13.0.0,<13.41.0`
- [PKSA-6gnv-zb3x-x4nv](https://github.com/laravel/framework/security/advisories/GHSA-f3ph-5p6j-34xr) laravel/framework (medium) `<12.72.0|>=13.0.0,<13.43.0`
- [PKSA-xggw-63vc-6cjz](https://github.com/laravel/framework/security/advisories/GHSA-cvfq-f547-rv2g) laravel/framework (medium) `<12.72.0|>=13.0.0,<13.43.0`
- [PKSA-yxbx-3c9s-cjt9](https://github.com/laravel/framework/security/advisories/GHSA-63hm-g96r-2m2q) laravel/framework (low) `<12.71.0|>=13.0.0,<13.40.0`
- [PKSA-273f-gxck-7gpy](https://github.com/laravel/framework/security/advisories/GHSA-8h64-cpq2-9h2g) laravel/framework (high) `<12.74.0|>=13.0.0,<13.38.0`
- [PKSA-2bmm-q557-5vc9](https://github.com/thephpleague/commonmark/security/advisories/GHSA-jj45-w5cj-2hc8) league/commonmark (medium) `<=2.10.8`
- [PKSA-m1cp-gj4q-vmzp](https://github.com/thephpleague/commonmark/security/advisories/GHSA-h4px-59g8-q37c) league/commonmark (low) `>=2.6.0,<2.10.8`
- [PKSA-r8hh-2rbv-9n38](https://github.com/thephpleague/commonmark/security/advisories/GHSA-8q9g-2c37-97xp) league/commonmark (medium) `>=2.0.0,<2.10.8`
- [PKSA-f7y1-63y2-26n7](https://github.com/CarbonPHP/carbon/security/advisories/GHSA-2v85-79j8-g549) nesbot/carbon (medium) `>=2.0.0,<=3.15.1`
- [PKSA-4m8w-st5d-6d84](https://github.com/CarbonPHP/carbon/security/advisories/GHSA-5m4p-gmwq-gpww) nesbot/carbon (medium) `>=1.25.0,<=3.15.1`
- [PKSA-821p-g4wv-7qvd](https://symfony.com/cve-2026-149630) symfony/error-handler (medium) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-8c2p-bf47-97n3](https://symfony.com/cve-2026-149628) symfony/http-foundation (high) `>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-zpmq-mjc2-6kzv](https://symfony.com/cve-2026-151726) symfony/http-foundation (high) `>=3.4.5,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-8swz-ssf5-k5gj](https://symfony.com/cve-2026-151222) symfony/http-foundation (medium) `>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-1yx7-9v6p-cqt6](https://symfony.com/cve-2026-150267) symfony/http-foundation (low) `>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-9324-b785-svmw](https://symfony.com/cve-2026-149601) symfony/http-foundation (medium) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-n8ny-bp75-h811](https://symfony.com/cve-2026-149622) symfony/http-foundation (medium) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-pvfq-js7f-y1vd](https://symfony.com/cve-2026-149603) symfony/http-foundation (high) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-mz8x-xq3c-5zzg](https://symfony.com/cve-2026-149602) symfony/http-foundation (medium) `>=4.1.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-nxjs-s6hn-vb6m](https://github.com/symfony/symfony/security/advisories/GHSA-xg2q-4rrq-657q) symfony/http-foundation (medium) `>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.23|>=8.0.0,<8.1.0|>=8.1.0,<8.1.11`
- [PKSA-7b9s-mkdg-qfhs](https://symfony.com/cve-2026-133748) symfony/http-foundation (medium) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.57|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.50|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.23|>=8.0.0,<8.1.0|>=8.1.0,<8.1.11`
- [PKSA-qgp8-6q73-5w6n](https://symfony.com/cve-2026-135802) symfony/http-foundation (medium) `>=2.0.0,<2.1.0|>=2.1.0,<2.2.0|>=2.2.0,<2.3.0|>=2.3.0,<2.4.0|>=2.4.0,<2.5.0|>=2.5.0,<2.6.0|>=2.6.0,<2.7.0|>=2.7.0,<2.8.0|>=2.8.0,<3.0.0|>=3.0.0,<3.1.0|>=3.1.0,<3.2.0|>=3.2.0,<3.3.0|>=3.3.0,<3.4.0|>=3.4.0,<4.0.0|>=4.0.0,<4.1.0|>=4.1.0,<4.2.0|>=4.2.0,<4.3.0|>=4.3.0,<4.4.0|>=4.4.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.56|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.50|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.23|>=8.0.0,<8.1.0|>=8.1.0,<8.1.11`
- [PKSA-mfk7-7n9q-vfyt](https://symfony.com/cve-2026-135801) symfony/http-foundation (low) `>=5.4.50,<5.4.56|>=6.4.29,<6.4.50|>=7.3.7,<7.4.0|>=7.4.0,<7.4.23|>=8.0.0,<8.1.0|>=8.1.0,<8.1.11`
- [PKSA-24ph-xkrh-y79j](https://symfony.com/cve-2026-118514) symfony/http-foundation (medium) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.56|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.50|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.23|>=8.0.0,<8.1.0|>=8.1.0,<8.1.11`
- [PKSA-thh1-j7h2-5qrt](https://symfony.com/cve-2026-149636) symfony/http-kernel (medium) `>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-26wt-g5xn-x985](https://symfony.com/cve-2026-149646) symfony/http-kernel (medium) `>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-496j-r5k5-v5rj](https://symfony.com/cve-2026-149617) symfony/http-kernel (high) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-jdkn-5s14-sggj](https://symfony.com/cve-2026-149623) symfony/http-kernel (medium) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-82fk-r9k2-m2dx](https://symfony.com/cve-2026-149618) symfony/http-kernel (medium) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-1mg7-jt5s-rp42](https://symfony.com/cve-2026-149630) symfony/http-kernel (medium) `>=2.3.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-k1tg-4k6j-w4xf](https://symfony.com/cve-2026-133743) symfony/http-kernel (high) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.57|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.51|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.24|>=8.0.0,<8.1.0|>=8.1.0,<8.1.12`
- [PKSA-3gxv-7xhq-mgmz](https://github.com/symfony/symfony/security/advisories/GHSA-wg5q-m2ww-f3c9) symfony/http-kernel (low) `>=2.8.44,<3.0.0|>=3.4.14,<4.0.0|>=4.0.14,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.56|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.50|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.23|>=8.0.0,<8.1.0|>=8.1.0,<8.1.11`
- [PKSA-mzwg-8xqj-5r9c](https://symfony.com/cve-2026-151733) symfony/mailer (low) `>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-79z7-fk71-yjw2](https://symfony.com/cve-2026-149610) symfony/mailer (medium) `>=4.3.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-vqxj-j8fm-1q3k](https://symfony.com/cve-2026-133751) symfony/mailer (medium) `>=7.3.0,<7.4.0|>=7.4.0,<7.4.24|>=8.0.0,<8.1.0|>=8.1.0,<8.1.12`
- [PKSA-9r8k-3vgs-8f3v](https://symfony.com/cve-2026-133755) symfony/mailer (medium) `>=7.3.0,<7.4.0|>=7.4.0,<7.4.24|>=8.0.0,<8.1.0|>=8.1.0,<8.1.12`
- [PKSA-1kc1-w81y-wqbk](https://symfony.com/cve-2026-149608) symfony/mime (low) `>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-1ppf-wnsj-s4hr](https://symfony.com/cve-2026-149606) symfony/mime (high) `>=5.4.45,<5.4.59|>=6.4.13,<6.4.53|>=7.1.6,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-jdbf-c13g-8q6r](https://symfony.com/cve-2026-149607) symfony/mime (medium) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-97vq-1md9-z7p4](https://symfony.com/cve-2026-149604) symfony/mime (high) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-yccg-mxty-vx8r](https://symfony.com/cve-2026-149605) symfony/mime (high) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-t5qc-gtvd-vkhd](https://symfony.com/cve-2026-149620) symfony/routing (medium) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-8qgr-1ghh-b84r](https://symfony.com/cve-2026-149619) symfony/routing (medium) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-4zzt-jcfh-tjrm](https://symfony.com/cve-2026-149621) symfony/routing (low) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.59|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.53|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.27|>=8.0.0,<8.1.0|>=8.1.0,<8.1.15|>=8.2.0,<8.2.2`
- [PKSA-pbtx-4qgh-mmkh](https://symfony.com/cve-2026-133746) symfony/routing (medium) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.57|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.51|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.24|>=8.0.0,<8.1.0|>=8.1.0,<8.1.12`
- [PKSA-2vy6-qchn-f13r](https://symfony.com/cve-2026-133754) symfony/routing (medium) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.57|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.51|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.24|>=8.0.0,<8.1.0|>=8.1.0,<8.1.12`
- [PKSA-y8c5-1b7f-r1gj](https://symfony.com/cve-2026-118516) symfony/routing (medium) `>=4.1.0,<4.2.0|>=4.2.0,<4.3.0|>=4.3.0,<4.4.0|>=4.4.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.56|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.50|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.23|>=8.0.0,<8.1.0|>=8.1.0,<8.1.11`
- [PKSA-z26z-pvg7-6wn1](https://github.com/phpdotenv/phpdotenv/security/advisories/GHSA-v37r-475v-c294) vlucas/phpdotenv (low) `>=3.0.0,<5.8.1`
- [PKSA-w814-cy5q-nwjc](https://github.com/phpdotenv/phpdotenv/security/advisories/GHSA-3jfq-76j9-qmgg) vlucas/phpdotenv (low) `>=4.0.0,<5.8.1`
- [PKSA-dsy9-9bhh-pkx6](https://github.com/laravel/pint/security/advisories/GHSA-x3fj-vxgr-g763) laravel/pint (medium) `>=1.31.0,<1.32.2|<1.30.7`
- [PKSA-nktx-f1n1-b4yd](https://github.com/symfony/symfony/security/advisories/GHSA-hwfg-qwvh-2wfx) symfony/yaml (high) `>=2.0.0,<3.0.0|>=3.0.0,<4.0.0|>=4.0.0,<5.0.0|>=5.0.0,<5.1.0|>=5.1.0,<5.2.0|>=5.2.0,<5.3.0|>=5.3.0,<5.4.0|>=5.4.0,<5.4.56|>=6.0.0,<6.1.0|>=6.1.0,<6.2.0|>=6.2.0,<6.3.0|>=6.3.0,<6.4.0|>=6.4.0,<6.4.50|>=7.0.0,<7.1.0|>=7.1.0,<7.2.0|>=7.2.0,<7.3.0|>=7.3.0,<7.4.0|>=7.4.0,<7.4.23|>=8.0.0,<8.1.0|>=8.1.0,<8.1.11`
