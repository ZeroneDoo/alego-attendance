# Syarat selesai per fase

| Transisi | Bukti |
|---|---|
| NOT_STARTED → READY | Cakupan disetujui, keputusan relevan tersedia, prasyarat keras terbukti untuk kontrak yang dipakai, lingkungan dan jalur pulih siap |
| READY → IN_PROGRESS | Ada permintaan pelaksanaan, baseline Git dan checkpoint diperiksa |
| IN_PROGRESS → IMPLEMENTED | Perubahan terbatas selesai, kriteria yang bisa diperiksa statis dan tes otomatis wajib lulus, bukti tercatat |
| IMPLEMENTED → PENDING_QA | Ada uji manual, perangkat atau lingkungan wajib yang belum dilakukan. Simpan hasil yang sudah lulus dan daftar uji tersisa |
| IMPLEMENTED atau PENDING_QA → COMPLETED | Semua bukti wajib sesuai lingkup terpenuhi dan daftar di bawah lulus. Verifikasi produksi hanya untuk pekerjaan rilis yang benar-benar dijalankan |
| PENDING_QA → IN_PROGRESS | Uji gagal, simpan reproduksi dan ulangi pemeriksaan terdampak |
| Aktif → BLOCKED → READY | Tuliskan hambatan, pemilik dan bukti pembuka. Pertahankan artefak yang sudah selesai |
| ON_HOLD → NOT_STARTED | Hanya melalui keputusan bisnis eksplisit dan penetapan ulang cakupan. PERF-FR-001 tetap ON_HOLD |

Pekerjaan konsumen yang independen dapat memakai bagian prasyarat yang teruji dengan bukti tercatat. Jangan aktifkan jalur yang masih bergantung pada QA tertunda. Milestone selesai bila semua subfase dalam cakupan COMPLETED dan regresi lintas fase lulus. Temuan baru pada pekerjaan selesai harus memiliki bukti reproduksi sebelum dibuka kembali.

- [ ] FR/BR disetujui, TC, kriteria kartu dan regresi terkait terpenuhi. Perilaku lama yang sah tetap berjalan.
- [ ] RBAC server dan UI selaras. Penolakan akses langsung, kegagalan, retry dan integritas histori diuji sesuai risiko.
- [ ] [Validasi](TESTING_STRATEGY.md) dan kompatibilitas migrasi dicatat terpisah. QA manual memuat hasil atau N/A beralasan. Ungkap keterbatasan tersisa.
- [ ] Periksa diff dan berkas baru, tanpa perubahan tak terkait. git diff --check lulus. Sinkronkan gap, jejak, spesifikasi, dokumentasi kontrak terdampak dan [checkpoint](../PROGRESS.md) dengan langkah berikut dan hambatan.

Status fase terpisah dari status audit kebutuhan dan hasil uji. COMPLETED tidak memberikan izin deploy.

## Posisi sesi

[Posisi tunggal](CURRENT_PHASE.md) memuat satu subfase. Aktif pada tabel berarti READY, IN_PROGRESS, IMPLEMENTED atau PENDING_QA. Jika hambatan diketahui sebelum siap, tetap NOT_STARTED dengan prasyarat tercatat. BLOCKED kembali ke READY setelah bukti pembuka dan pemeriksaan ulang prasyarat. Saat melanjutkan, pulihkan bukti implementasi yang masih valid tanpa mengulang pekerjaan. Hasil verifikasi terpisah per lingkungan. Penutupan memerlukan checkpoint dan pembaruan jejak, lalu berhenti sesuai [serah terima](SESSION_HANDOFF.md).
