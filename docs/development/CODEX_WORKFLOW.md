# Alur satu subfase

1. **Konteks.** Baca [AGENTS](../../AGENTS.md), [posisi](CURRENT_PHASE.md) dan aturan direktori. Cocokkan permintaan dengan satu kartu, [peta konteks](MODULE_CONTEXT_MAP.md), [serah terima](SESSION_HANDOFF.md) dan checkpoint terakhir. Bandingkan branch, HEAD, status, diff termasuk staged dan berkas baru. Jika posisi berbeda dari instruksi terbaru, rekonsiliasi dulu, jangan membuat catatan aktif kedua.
2. **Persiapan.** Telusuri [FR/BR, GAP dan TC](PHASE_TRACEABILITY.md), syarat penerimaan modul, [prasyarat keras](MODULE_DEPENDENCIES.md), keputusan dan [dampak](CHANGE_IMPACT_MATRIX.md). Periksa perilaku sekarang, pemanggil, komponen, utilitas, tes, kompatibilitas data produksi dan jalur pulih. Tentukan [tingkat uji](VALIDATION_MATRIX.md) sebelum menyunting.
3. **Pelaksanaan.** Ubah hanya lingkup sah. Pertahankan pekerjaan pengguna, histori, izin server dan UI, interaksi optimistis dan kontrak lama. Gunakan kembali solusi yang ada. Tambah regresi relevan. Pisahkan temuan lain di backlog. Jangan mengubah arsitektur tanpa persetujuan.
4. **Verifikasi.** Catat perintah, hasil aktual dan bukti aman. Bandingkan dengan baseline untuk membedakan kegagalan lama dan baru. Jika asal belum jelas, tulis belum diketahui. Selidiki dan perbaiki dalam lingkup. Jangan menyatakan lulus jika pemeriksaan terlewat.
5. **Dokumentasi.** Perbarui bukti, status gap, jejak, kontrak atau spesifikasi yang berubah. Pertahankan audit historis bertanggal. Simpan [checkpoint](CHECKPOINT_TEMPLATE.md) dan perbarui posisi serta handoff bila perlu. Ikuti [transisi](DEFINITION_OF_DONE.md).
6. **Penutupan.** Laporkan hasil nyata, QA tertunda, keterbatasan dan satu kandidat berikut. Berhenti. Permintaan investigasi tanpa perubahan berakhir dengan laporan saja.

## Kendali pengguna

Git manual. Boleh melihat status, diff, cabang, referensi dan riwayat relevan. Tanpa instruksi spesifik jangan membuat atau berpindah cabang, stage, commit, push, merge, rebase, tag atau membuang perubahan. Deployment tetap manual. Produksi dan perubahan infrastruktur memerlukan izin eksplisit.

Definisi migrasi boleh dalam fase yang diminta. Eksekusi development oleh pengguna kecuali diberi izin khusus. Sebelum tes verifikasi identitas target efektif, konfigurasi cache, server, basis data, volume dan batas izin terpisah tanpa mencetak rahasia. Jangan mengandalkan nama lingkungan. Bila ragu hentikan operasi DB, lanjutkan inspeksi aman. Jangan reset DB aplikasi atau menguji pada development maupun produksi.

Cek persetujuan eksplisit roadmap, fase, kebutuhan nyata, versi kompatibel, paket yang sudah ada dan lockfile. Gunakan pengelola paket proyek. Minta konfirmasi untuk instalasi lain termasuk kandidat evaluasi. Hindari upgrade sampingan.

## Efisiensi dan laporan

Gunakan Ponytail Full dan RTK bila tersedia. Cek hook sebelum memberi prefix, gunakan native bila perlu bukti lengkap. Cari ID dengan rg, baca rentang pendek, diff per berkas dan tes terarah. Hindari memuat seluruh spesifikasi, lockfile, keluaran build, log, percakapan lama atau audit berulang. Catat batas kerja sebelum konteks habis. Alat opsional tidak menghalangi pekerjaan. Jangan mengurangi otorisasi atau validasi demi token.

Format singkat dalam Bahasa Indonesia

- **[ID] — [status]** Perubahan dan FR/BR, GAP, TC.
- **Validasi** Perintah, hasil dan yang dilewati. Laporkan penggunaan RTK, kebutuhan native serta statistik terukur dengan lingkup global atau selisih fase yang benar-benar tersedia.
- **Dampak** Frontend, backend, data, dependensi dan produksi yang relevan.
- **QA manual** Daftar centang, dokumentasi, keterbatasan dan tindakan berikutnya tanpa menjalankannya.

## Frontend

Ikuti [aturan frontend](../../frontend_v2/AGENTS.md) dan [desain](../DESIGN_SYSTEM.md). Next.js frontend_v2 memakai NextAuth dan BFF. Token Sanctum hanya di server. Pertahankan TanStack Query, kunci per akun, pembersihan cache, antrean optimistis, rollback dan revisi. Server menentukan hak dan hasil bisnis.

Pakai ulang FormDialog, DataTable, Field, Input, varian Button, fallback Avatar, format tanggal WIB, utilitas kueri dan penanganan error. Gunakan shadcn/ui resmi dengan emerald Alego. Desktop memakai Popover untuk pilihan sederhana dan Dialog untuk formulir kompleks. Seluler menggunakan Bottom Sheet. Jaga header dan footer tetap, badan bergulir, tooltip aksesibel, keyboard, reduced motion, breadcrumb tunggal dan keadaan kosong, memuat serta gagal. Uji fokus, portal, safe area, pointer dan keyboard iOS pada Safari sesuai [checklist](QA_CHECKLIST.md). Hindari implementasi UI ganda.

## Backend

Ikuti [aturan Laravel](../../backend/AGENTS.md). Gunakan lapisan yang dibutuhkan sesuai pola fitur yang ada. Daftar berikut menjelaskan tanggung jawab bila lapisan dipakai, tanpa mewajibkan kelas baru.

- Controller menghubungkan HTTP ke Use Case. Form Request memvalidasi masukan. Policy memutus hak objek sesuai RBAC tetap atau gunakan pemeriksaan server yang sudah ada.
- Action atau Use Case mengoordinasikan operasi, transaksi, lock, revisi dan idempotensi. Service menyatukan aturan dan kalkulasi lintas modul. Repository membatasi akses data. Model memetakan relasi dan tipe.
- API Resource menyajikan kontrak respons yang konsisten bila digunakan. Job memproses pekerjaan yang aman diulang. Event menyatakan kejadian, Listener menangani efek samping setelah transaksi berhasil bila relevan.

Jaga audit konsisten, identitas historis, akses privat tiap unduhan, respons aman tanpa detail internal dan regresi otorisasi. Jangan menyimpulkan kondisi produksi dari definisi migrasi.
