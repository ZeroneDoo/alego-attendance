# Posisi kerja tunggal

**IMP-00 · Baseline dan perlindungan**

IMP-00A · Baseline isolasi · **NOT_STARTED**

- Tujuan MOD-26 sesuai [kartu](IMPLEMENTATION_PHASES.md) adalah menginventaris versi, kapasitas dan pemisahan Docker. Tidak ada prasyarat fase keras. Belum READY karena kesiapan lingkungan dan jalur pulih belum dibuktikan sesuai [DoD](DEFINITION_OF_DONE.md).
- [Jejak](PHASE_TRACEABILITY.md) pendukung IMP-00B meliputi GAP-26, BKP-BR-001 dan BKP-FR-003. Tidak ada FR/BR atau TC milik langsung 00A. Baca [MOD-26](../modules/26-backup-recovery/README.md), [isolasi](RELEASE_STRATEGY.md), [validasi](VALIDATION_MATRIX.md) dan [alur](CODEX_WORKFLOW.md).
- [Checkpoint dan handoff IMP-00A](../PROGRESS.md#imp-00a) mencatat baseline lokal. Hambatan sebelum READY sesuai DoD. Kedua endpoint Docker lokal tidak tersedia, tujuan DB, volume dan penampung pesan belum terbukti terpisah.
- Lanjutkan hanya pemeriksaan 00A setelah lingkungan lokal khusus tersedia. Cocokkan ulang baseline, periksa tujuan tanpa nilai rahasia dan hentikan jika meragukan. Tanpa akses produksi, perubahan aplikasi, migrasi, backup atau restore.
- IMP-00B menunggu kelulusan 00A dan instruksi tersendiri.
