# QA UI-HF-01

Status NOT_VERIFIED pada Safari macOS dan iOS. Ulangi tiap alur di kedua platform dan catat versi, hasil, elemen fokus dan lapisan teratas. Pemeriksaan sumber dan handler tidak menggantikan uji perangkat.

| Alur | Pemeriksaan khusus |
|---|---|
| Tambah karyawan | Fokus input, ketik, pilih divisi, validasi dan simpan |
| Edit karyawan | Nilai awal, ubah, batal dan buka ulang |
| Divisi | Input, simpan sekali dan galat tetap dapat diedit |
| Pelanggan | Pilih kategori dan pertahankan proteksi draf |
| Target | Gulir isi panjang dan jangkau footer |
| Sheet tugas → aktivitas | Tutup aktivitas dahulu, lanjutkan interaksi tugas |
| Aktivitas → NativeSelect | Pilih jenis dengan sentuhan dan keyboard |
| Detail absensi → foto | Tutup foto, kembali ke detail |
| Koreksi | Form bertahap, alasan dan pembatalan |
| Laporan harian | Detail, catatan dan konfirmasi bertingkat |
| Konfirmasi | Fokus awal Batal, cegah aksi ganda saat sibuk |
| Navigasi seluler | Buka drawer, navigasi, ubah orientasi dan buka dialog berulang |

- [ ] Pada kontrol yang tersedia coba klik, ketik, Tab dan Shift+Tab, pilihan, Checkbox, Switch, gulir sentuh, simpan, batal, X, Escape dan klik luar sesuai kebijakan. Uji juga saat submit tertunda, gagal dan selesai.
- [ ] Ulangi buka/tutup cepat, termasuk dari DropdownMenu dan popover bila tersedia. Pastikan fokus pulih, hanya lapisan teratas interaktif, latar kembali dapat diklik dan digulir sesudah lapisan terakhir ditutup.
- [ ] Periksa layar kecil, lanskap, safe area, pembesaran input text-sm, keyboard virtual, footer, perubahan tinggi viewport dan reduced motion. Saat macet rekam elementFromPoint, pointer-events pada body dan konten, inert, aria-hidden serta urutan portal tanpa data pribadi.

## Temuan statis

[Dialog](../../frontend_v2/components/ui/dialog.tsx) memakai radix-ui 1.10.1, react-dialog 1.3.8, react-dismissable-layer 1.3.1, react-focus-scope 1.4.1 dan Motion 15.0.3 pada instalasi audit. Satu lokasi dismissable-layer pada lockfile. Radix mengelola pointer body, fokus, penyembunyian latar dan kunci gulir. CSS aplikasi membatasi gulir main. Dialog memakai fade Motion pada asChild. AlertDialog dan Sheet memakai animasi CSS. Urutan overlay lalu konten pada z-50 perlu diuji saat animasi keluar bertumpuk. Tidak ada bukti runtime bahwa Motion, Presence, pembatalan sentuhan, hidrasi atau status busy menyebabkan insiden.

Host awal tersimpan dapat menunjuk ke drawer yang kemudian ditutup. Selector :modal juga berisiko gagal bila tidak dikenali. Drawer navigasi merupakan satu-satunya dialog native yang ditemukan. Portal kini menggunakan tujuan bawaan Radix dan hook fokus menutup drawer navigasi terbuka ketika lapisan mengambil fokus. Tidak ada perubahan global pada pointer atau aksesibilitas. Uji ulang urutan fokus setelah breakpoint berubah. Tinggi vh menjadi cadangan dvh, sedangkan perilaku keyboard virtual tetap perlu bukti perangkat.

## DOC-03 · Skenario untuk fase implementasi

NOT_VERIFIED. Daftar ini melengkapi TC di [modul](../README.md). Tidak dijalankan dalam fase dokumentasi.

- [ ] CRM. Uji alih pemilik, anggota nonaktif, capaian 125%, buka ulang anak ketika ada drag tertunda, konflik revisi dan bukti sah. Arsip dan pulihkan tanpa mengirim pengingat pelanggan yang tidak terkait dua kali.
- [ ] Dasbor. Bandingkan empat peran, izin, libur dan checkout lintas tanggal. Satu panel gagal, lainnya tetap interaktif. Filter historis tidak menyembunyikan perhatian kini.
- [ ] Notifikasi. Uji jadwal WIB, pembatalan, H+1, pencabutan akses, 99+, retensi dan tautan kedaluwarsa. Simulasikan rollback transaksi, event ganda, urutan terbalik, kehilangan koneksi dan pergantian akun.
- [ ] PWA. Gunakan web tanpa pemasangan, tolak Push, cabut satu perangkat, periksa layar terkunci, pembaruan aset dan cache offline tanpa data privat. Verifikasi panduan Layar Utama iOS/iPadOS.
- [ ] Audit. Tolak peran non-O, periksa snapshot dan sanitasi, retensi tanpa hapus manual, ekspor CSV dan Excel serta indikator realtime tanpa pergantian halaman.
- [ ] Rekap. Bandingkan seluruh hasil dengan pratinjau, periode maksimal, konteks historis, libur kosong, durasi dan jam pulang hilang. Uji retry worker, hak unduh dan kedaluwarsa menurut [retensi](../shared/FILE_STORAGE.md).
- [ ] Profil. Uji avatar rusak atau diganti, login Google, pembatasan nama, sandi dan pencabutan akses API, kanal serta Push. Ulangi QA Safari di atas.

## DOC-04 · Skenario NOT_VERIFIED

- [ ] Safari macOS dan iOS. Buka Sheet detail lalu dropdown di Sheet dan di Dialog bertingkat, pilih dengan pointer, keyboard dan sentuhan. X serta Escape menutup lapisan teratas sesuai izin. Cek pemulihan fokus dan interaksi latar setelah semua ditutup. Ulangi buka dan tutup.
- [ ] iPhone dan iPad. Isi alasan dalam AlertDialog dengan keyboard virtual terbuka. Uji gulir isi tanpa menggeser header atau footer, perubahan orientasi, tinggi viewport dinamis, safe area, fokus dan konfirmasi tunggal. Monitoring runtime tidak menggantikan uji ini.
- [ ] Bandingkan empat peran untuk setiap endpoint teknis dan tautan privat. Uji pencabutan satu sesi offline, perlindungan SA, akun arsip, perubahan peran dan snapshot tanpa identitas rekaan.
- [ ] Bandingkan monitoring, pengingat, dashboard dan ekspor pada libur, izin, nonaktif dan batas 04.00. Uji legenda serta riwayat privat. Pastikan 4/5 tugas dan capaian 6/10 tetap 80% dan 60%.
- [ ] Uji presence multikoneksi tanpa noise, kegagalan agregasi, fingerprint tersanitasi dan kejadian berulang. Pastikan kolektor tidak memuat aplikasi lain, tidak ada retry massal dan pengumuman maintenance tidak mengaktifkan mode otomatis.
- [ ] Di simulasi terisolasi uji backup Partial, verifikasi gagal, kunci terpisah, rotasi terlindungi, pemulihan tanpa pengiriman nyata dan sesi lama tetap tercabut. Catat RPO/RTO tanpa mengasumsikan sukses.
- [ ] Uji batch arsip terputus, pemulihan foto dengan izin berubah, backup kedaluwarsa saat arsip masih wajib, orphan yang mendapat referensi baru dan tekanan disk 95%. Lindungi bukti terakhir dan transaksi. Periksa kualitas foto baru Android serta iPhone tanpa mengubah foto lama.

## IMP-03B · Sebelum perubahan lingkungan

- [ ] Cocokkan [gerbang migrasi](MIGRATION_STRATEGY.md#imp-03b-preflight) termasuk backup teruji, indeks implisit dan waktu tunggu lock pada salinan terisolasi.
- [ ] Pada QA sintetis, ulangi penolakan hapus induk dan perubahan koreksi, akses histori sesudah arsip dengan tugas aktif dan penolakan sesi lama. Pastikan divisi terpakai mengembalikan 409 dan divisi kosong dapat dihapus.

<a id="imp-04a-iphone"></a>

## IMP-04A · Penerimaan Safari fisik

Gunakan akun dan rekaman sintetis pada QA terisolasi. Catat model, versi OS dan Safari, orientasi, zoom, keyboard, Reduce Motion dan alur. Jalankan juga 12 alur di atas pada Safari macOS dan iOS.

1. Buka menu navigasi, pilih Divisi lalu Tambah. Ketuk input, buka keyboard, gulir sampai bawah. Header dan footer tetap terjangkau, hanya isi bergulir. Uji potret, lanskap dan pembesaran. Simpan kosong, periksa fokus galat, lalu simpan valid dua ketukan cepat. Hanya satu mutasi boleh terjadi.
2. Buka ulang dari pemicu yang sama. Batal, X dan Escape dengan keyboard eksternal harus mengembalikan fokus ke pemicu yang masih ada. Ulangi tiga kali dan pastikan halaman bisa disentuh serta digulir. Uji juga Employee, Customer dan Target termasuk pencarian dan pilihan bertingkat.
3. Buka tugas → Sheet → Aktivitas. Gunakan edit agar membuka dialog saat create memakai composer inline. Ketuk pilihan, pilih lalu tutup pilihan. Bandingkan tap ketika gulir melambat dan sesudah berhenti. Form tetap aktif. Tutup form, lanjutkan mengetik di Sheet, tutup Sheet dan cek fokus pemicu semula. Uji menu popover tugas dan navigasi keyboard Tab serta Shift+Tab.
4. Dari detail Absensi buka foto sintetis dan tutup. Dari Laporan Harian buka konfirmasi catatan lalu batal. Setiap aksi hanya menutup lapisan teratas. Ulangi dengan Reduce Motion.
5. Jika macet, catat langkah pertama yang gagal. Di Web Inspector periksa tag dan data-slot dari elementFromPoint pada koordinat ketukan, activeElement, dialog:modal, :popover-open, inert, aria-hidden, pointer-events dan data-scroll-locked sebelum serta sesudah penutupan. Catat visualViewport.height dan offsetTop saat keyboard muncul. Jangan salin isi formulir, URL privat atau token. Lulus bila kontrol teratas merespons, fokus tidak keluar dari modal, tidak ada lapisan tersisa dan halaman kembali aktif.

Untuk regresi lokal dari frontend_v2 gunakan Node 26 dan perintah berikut dengan Chrome terpasang. Fixture memakai modul bawaan dependensi Next dan Tailwind, profil sementara, file lokal dan mutasi sintetis. Tidak memerlukan server aplikasi.

```powershell
node tests/browser/overlay-check.mjs "C:/Program Files/Google/Chrome/Application/chrome.exe"
```

<a id="imp-04a1-playwright"></a>

## IMP-04A.1 · Playwright Windows

[Uji otomatis](../../frontend_v2/tests/browser/overlay-playwright.mjs) memakai fixture lokal dari frontend_v2. Node 26, Playwright 1.66.1 di direktori sementara, channel Chrome yang sudah terpasang dan binary WebKit terpisah. Tidak membutuhkan akun atau database. Permintaan HTTP dan HTTPS diblokir. Trace dengan snapshot DOM disimpan di TEMP saat skenario gagal.

| Mesin | Desktop 1280×820 | Emulasi iPhone 13 390×664, sentuh dan reduced motion |
|---|---|---|
| Chromium melalui Chrome 160.0.8195.44 | Lulus | Lulus |
| Playwright WebKit 27.2 build 2413 | Lulus | Lulus |

Dari frontend_v2 gunakan PowerShell dengan direktori QA baru atau gunakan kembali direktori instalasi sementara yang masih tersedia dan lewati instalasi.

```powershell
$qa = Join-Path $env:TEMP ("alego-04a1-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $qa | Out-Null
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path $qa 'browsers'
npm install --prefix $qa --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.66.1
node "$qa/node_modules/playwright/cli.js" install webkit
node tests/browser/overlay-playwright.mjs $qa
```

Cakupan mencakup tiga siklus Divisi, Employee, Customer, Target, perpindahan drawer native ke Dialog, Menu tugas berpopover, TaskDrawer, FormDialog dengan Select, validasi native, posisi header dan footer saat isi bergulir, Batal, X, Escape, ActivityForm dengan NativeSelect dan FormData, preview sintetis serta AlertDialog. Cek pemulihan fokus, pointer dan pelepasan lock setiap kembali ke halaman. Tombol uji di dalam TaskDrawer membuka ActivityForm mode global dengan penyimpanan sintetis. Alur timeline berautentikasi tidak diuji. Scroll isi WebKit memakai scrollIntoViewIfNeeded. Drag sentuh diuji terpisah pada Chrome CDP.

Safari macOS dan iPhone fisik NOT_VERIFIED. Ulangi [pemeriksaan perangkat](#imp-04a-iphone) menjelang rilis, terutama keyboard virtual, safe area, tap saat gulir melambat dan zoom. Pekerjaan independen dapat memakai bukti lokal ini.
