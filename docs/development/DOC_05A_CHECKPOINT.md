# DOC-05A · Jejak audit 1 Januari 2027

Audit statis, tanpa akses runtime. Setiap huruf menandai hasil yang disimpan. Saat melanjutkan, bandingkan status Git, diff dan berkas baru dengan baseline lalu lanjutkan dari huruf berikutnya. Jangan timpa perubahan sebelumnya.

## A · Baseline

Branch upgrade-next-16.5.1 pada 6ee58bbe9288b42d16cca2d2fcbf216a8063d926. Sebelum audit terdapat 31 Markdown terlacak berubah dan 7 belum terlacak dari dokumentasi terdahulu. Tidak ada perubahan aplikasi. Nama branch tidak menentukan versi Next.js.

<details><summary>Dashboard Git sebelum audit</summary>

```text
 M DEPLOYMENT.md
 M docs/DESIGN_SYSTEM.md
 M docs/PROGRESS.md
 M docs/README.md
 M docs/architecture/AUTHENTICATION.md
 M docs/architecture/EXPORT.md
 M docs/architecture/OVERVIEW.md
 M docs/architecture/QUEUE_SCHEDULER.md
 M docs/architecture/SECURITY.md
 M docs/development/BACKLOG.md
 M docs/development/IMPLEMENTATION_GAPS.md
 M docs/development/QA_CHECKLIST.md
 M docs/modules/01-authentication/README.md
 M docs/modules/07-attendance/README.md
 M docs/modules/08-attendance-correction/README.md
 M docs/modules/09-leave-approval/README.md
 M docs/modules/10-daily-report/README.md
 M docs/modules/13-customer/README.md
 M docs/modules/14-target/README.md
 M docs/modules/16-activity/README.md
 M docs/modules/19-dashboard/README.md
 M docs/modules/20-notifications/README.md
 M docs/modules/21-audit-trail/README.md
 M docs/modules/22-recap-export/README.md
 M docs/modules/23-profile-preferences/README.md
 M docs/product/PRD.md
 M docs/product/ROADMAP.md
 M docs/shared/BUSINESS_RULES.md
 M docs/shared/FILE_STORAGE.md
 M docs/shared/MODULE_DEPENDENCIES.md
 M docs/shared/RBAC_MATRIX.md
?? docs/architecture/OBSERVABILITY.md
?? docs/architecture/RECOVERY.md
?? docs/architecture/STORAGE.md
?? docs/modules/24-application-usage/README.md
?? docs/modules/25-error-logs-system-health/README.md
?? docs/modules/26-backup-recovery/README.md
?? docs/modules/27-storage-management/README.md
```

</details>

[Compose](../../docker-compose.yml) membangun [frontend_v2](../../frontend_v2/Dockerfile) dengan Node 22 dan [backend](../../backend/Dockerfile) PHP 8.3 FPM. Definisi MySQL 8.4, nginx:1.30-alpine dan scheduler schedule:work. [Nginx internal](../../docker/nginx/backend.conf) dan [reverse proxy](../../deploy/nginx/alegosport.id.conf) perlu diuji terpisah. [Frontend lama](../../frontend/app/%28admin%29/dashboard/page.tsx) juga memiliki dashboard, divisi dan karyawan. Hindari menggandakan perubahan di sana.

Versi terkunci pada [Composer](../../backend/composer.lock) sesuai [manifest backend](../../backend/composer.json) meliputi laravel/framework v12.77.0, laravel/sanctum v4.3.3, phpunit/phpunit 11.5.57. [Lock npm](../../frontend_v2/package-lock.json) dan [manifest frontend](../../frontend_v2/package.json) mencakup next 16.4.5, react 19.3.0, next-auth 4.24.15, @tanstack/react-query 5.107.1, @tanstack/react-table 8.21.3, radix-ui 1.10.1, tailwindcss 4.3.4, lucide-react 1.69.0, motion 15.0.3, recharts 3.10.1, @dnd-kit/core 6.3.1, sonner 2.0.8, typescript 5.9.3. Tidak ada bukti paket Reverb, Echo dan pusher-js pada entri yang diperiksa. Tidak memeriksa instalasi lokal maupun produksi. Pengujian memakai PHPUnit, node:test dan skrip browser terpisah.

## Posisi audit

- A. Peta sumber dari git ls-files, rute Laravel, 27 spesifikasi dan indeks arsitektur. DOC-01–04, gap dan backlog menjadi konteks, bukan bukti implementasi. Lanjut B autentikasi.

- B. Matriks 01–02 dari seeder, identitas, middleware, BFF dan menu. Izin O dan SA berbeda dari target. Lanjut C.

- C. Matriks 03–06 dari lifecycle, repository, request dan migrasi. Arsip divisi, hak jadwal A dan histori masih gap. Lanjut D.

- D. Matriks 07–09 dari waktu server, storage, trigger, alur izin dan UI. Batas malam, alasan koreksi dan hak SA konflik. Lanjut E.

- E. Matriks 10–11 dan 22 dari laporan, catatan, rute dan daftar sumber. Gerbang waktu berbeda dari target, rekap belum ada. Lanjut F termasuk kategori 12.

- F. Matriks 12–14 dari customer, target, request dan migrasi. Kode terlihat, pemilik tersirat dan rumus progres berbeda. Lanjut G.

- G. Matriks 15–17 dari reconcile, visibility, attachments dan antrean 5.5. Jaga drag optimistis, tutup gap bukti terakhir dan status jadwal. Lanjut H.

- H. Matriks 18–19 dan pencarian agenda. Tujuh GET ada tanpa bukti tab CRM. Agregasi utama memakai whereHas. Lanjut I.

- I. Matriks 20, 21 dan 23 dari audit, profil, sesi dan scheduler. Snapshot identitas dan pencabutan per perangkat belum lengkap. Lanjut J.

- J. Matriks 24–27 dari Metrics, Health, scheduler, storage dan Compose. Volume bukan backup, readback dan RPO/RTO belum terbukti. Lanjut K.

- K. Audit frontend memetakan BFF, query dan pemisahan akun. Resolusi impor literal diperiksa, cache lintas sesi perlu tes. Lanjut L.

- L. Audit server mencakup route, Form Request, transaksi, respons, kalender, geocoding, agregasi dan scheduler. Kewajiban libur masih optional di kode. Lanjut M.

- M. Inventaris UI dan pemetaan impor tersimpan. Safari masih perlu perangkat, tidak ada klaim cacat runtime baru. Lanjut N.

- N. Risiko HIGH pada identitas, cascade, histori, koreksi, migrasi forward-only dan file. Pemeriksaan definisi saja. Lanjut O.

- O. Inventaris PHPUnit, node:test dan skrip browser dipetakan ke FR, BR dan TC. Ekspektasi lama untuk settings dan libur perlu rekonsiliasi. Lanjut P.

- P. Pemilik lintas modul dan regresi dicatat. Konflik optional pada hari libur dan pintasan gulir seluler dikonfirmasi di sumber. Lanjut Q.

- Q. Register 35 pemilik gap termasuk agenda, ringkasan 114 FR/BR dan 57 TC dikonsolidasikan. Belum ada gap historis yang dapat ditutup penuh. Lanjut R validasi.

- R. Validasi struktur, ID, hitungan, tautan dan cakupan Git selesai. Tujuh dokumen baru dan empat dokumen diperbarui. Verifikasi runtime di luar lingkup. Berhenti di DOC-05A.
