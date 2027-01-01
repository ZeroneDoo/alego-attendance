# Pilih validasi menurut risiko

Gunakan [strategi pengujian](TESTING_STRATEGY.md) untuk bukti dan [dampak](CHANGE_IMPACT_MATRIX.md) untuk menentukan cakupan. Tingkat lebih tinggi menyertakan pemeriksaan relevan di bawahnya. Risiko akses atau data dapat menaikkan subfase kecil ke L2/L3.

| Tingkat | Kapan | Bukti |
|---|---|---|
| L1 terarah | Rutin | Sintaks PHP, TypeScript, ESLint berkas berubah, tes frontend/backend terkait, konsistensi dokumentasi dan git diff --check sesuai perubahan |
| L2 integrasi | Kontrak bersama, hak, interaksi nyata, penutupan milestone | Regresi modul langsung, kompatibilitas API/BFF dan DB, otorisasi negatif, UI, kegagalan, retry dan pemulihan. Gunakan browser relevan saat ada masalah interaksi atau milestone UI |
| L3 rilis | Kandidat rilis atau risiko tinggi | Build produksi, image Docker, latihan migrasi MySQL terisolasi, integrasi, staging, perangkat fisik relevan, backup, recovery, smoke dan rollback sesuai [rilis](RELEASE_STRATEGY.md) |

Markdown saja cukup tautan, ID, referensi, konsistensi, diff dan pemeriksaan manual berkas baru. Visual lokal cukup L1 frontend dan skenario tampilan terkait kecuali perubahan interaksi berisiko. Pisahkan Chromium, WebKit, Safari nyata dan iOS fisik beserta versi. Batas eksplisit tugas berlaku. Catat uji wajib yang tertunda tanpa mengklaim lulus.

## Contoh perintah mendatang

Pilih berkas sesuai perubahan. Jalankan dari direktori yang disebut, hanya bila dependensi sudah tersedia dan [isolasi](CODEX_WORKFLOW.md) terbukti sebelum pengujian. Jangan memakai perintah yang mengunduh paket otomatis.

- Akar proyek memakai `git status --short` dan `git diff --check`. Periksa pula staged dengan `git diff --cached --check` bila ada.
- Di frontend_v2, [manifest npm](../../frontend_v2/package.json) mendefinisikan `npm run lint -- lib/auth.ts` melalui eslint dan `npm run build` melalui next build untuk L3 atau bila diwajibkan. Gunakan `npx --no-install tsc --noEmit` untuk proyek TypeScript ketika diperlukan dan `node --test tests/attendance-cache.test.mjs` sebagai [contoh terarah](../../frontend_v2/tests/attendance-cache.test.mjs). Tidak ada skrip npm test atau typecheck di baseline.
- Di backend, gunakan `php -l routes/api.php` untuk contoh sintaks dan `php vendor/bin/phpunit tests/Feature/AccountTest.php` untuk [contoh akun](../../backend/tests/Feature/AccountTest.php). [Composer](../../backend/composer.json) mendeklarasikan PHPUnit sebagai dependensi pengembangan. Verifikasi target DB efektif lebih dahulu. Tidak ada skrip composer test di baseline.

Simpan perintah, hasil, alasan skip, lingkungan dan bukti tersanitasi per jenis uji pada [checkpoint](CHECKPOINT_TEMPLATE.md). Contoh di atas tidak dieksekusi dalam DOC-05C.
