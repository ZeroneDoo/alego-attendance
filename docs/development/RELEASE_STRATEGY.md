# Lingkungan dan rilis

[Runbook](../../DEPLOYMENT.md) mencatat satu scheduler dan pekerjaan sinkron. Worker dan layanan tambahan hanya setelah fase pemilik teruji.

- Development lokal untuk pengembangan dan data sintetis. Staging terisolasi harus memakai database, proyek Docker, volume, rahasia, autentikasi, cookie, callback, storage, antrean dan jaringan berbeda. Batasi akses, gunakan data sintetis atau tersanitasi, arahkan email dan Push ke penampung uji, blokir tujuan bisnis nyata. Verifikasi tujuan sebelum latihan.
- Riwayat VPS bersama 4 vCPU, RAM 18 GB dan batas 2048 PID serta kehabisan worker Next.js belum membuktikan kapasitas kini. Ukur puncak dan ruang sisa CPU, RAM, disk, I/O, PID serta dampak build, worker, backup dan layanan tetangga. Tanpa margin teruji gunakan integrasi Docker lokal dengan pemisahan setara. Catat keterbatasan kesetaraan dan biarkan validasi staging tertunda bila belum dilakukan.
- Produksi operasional tetap di bawah kendali pengguna. Kelak gunakan feature/*, fix/* dan docs/* untuk perubahan terbatas, integrasikan melalui tinjauan ke develop, promosikan kandidat tervalidasi ke main dan kaitkan tag rilis dengan revisi serta image yang disetujui. Tidak ada tindakan Git otomatis.

## Gerbang

1. IMP-23A/B mencatat cakupan kandidat, dependensi, P0 relevan tertutup, keputusan, hasil QA dan tolok ukur beban. Tolak kandidat jika terjadi kebocoran akses, selisih data atau risiko tinggi tanpa bukti.
2. IMP-24A memeriksa kecocokan versi aplikasi lama dan baru, skema, kontrak, trigger, volume, konfigurasi autentikasi, worker dan kapasitas. Buat build produksi di lingkungan terkendali, validasi image Docker dan identitas artefak. Latih deploy, health, smoke dan rollback terisolasi. Catat waktu pulih dan kehilangan data terhadap sasaran yang disetujui.
3. IMP-24B membutuhkan persetujuan eksplisit, operator, jendela perubahan, backup pra-rilis terverifikasi dan image stabil sebelumnya. Setelah rilis yang diotorisasi, periksa health frontend, BFF, Laravel, DB, scheduler dan antrean. Uji login, izin peran, baca absensi, bukti privat dan dashboard tanpa transaksi bisnis nyata. Pantau error, latensi, PID dan backlog terhadap baseline.
4. Jika health gagal, izin meluas, data berbeda atau sumber daya melewati ambang disepakati, hentikan promosi dan penulisan terdampak. Isolasi job, kembalikan image kompatibel, ulangi smoke dan catat insiden. Bila data tak kompatibel ikuti [pemulihan](MIGRATION_STRATEGY.md) dengan persetujuan terpisah. Jangan menimpa produksi dari hasil latihan.
