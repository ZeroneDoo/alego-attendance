# Dampak perubahan

Sebelum menyunting, ikuti pemanggil dari aksi sampai penyimpanan, job dan pembaca. Cocokkan dengan [peta sumber](MODULE_CONTEXT_MAP.md) dan [jejak](PHASE_TRACEABILITY.md). Catat ID tambahan dan risiko pada checkpoint. Angka pemilik menunjuk spesifikasi MOD yang harus disinkronkan bila target berubah. Konsumen hanya diperbarui jika aturan atau kontraknya terpengaruh. F mencakup UI dan desain, B backend dan API, D database dan strategi migrasi, I infrastruktur dan runbook. Untuk lintas pemilik pilih satu koordinator. Kolom perluasan menambah uji jika jalur itu terpengaruh, minimum mengikuti [matriks](VALIDATION_MATRIX.md).

| Perubahan | Pemilik dan aturan | Konsumen | Lapisan dan layanan | Minimum | Perluasan | Risiko produksi |
|---|---|---|---|---|---|---|
| Autentikasi | 01 AUTH-FR-001 | 02/23 | FB identitas | L2 login dan reset | L3 migrasi akun | Terkunci |
| Sesi | 01 PRF-BR-003 | 23/24 | FBD revoke | L2 offline dua perangkat | Kanal privat aktif | Token lama |
| RBAC tetap | 02 RBAC-FR-001 | Semua rute terkait | FB middleware | L2 URL langsung | Seluruh menu terdampak | Eskalasi |
| Arsip akun | 03 EMP-BR-001 | 01/13/14/15 | FBD sesi | L2 nonaktif dan alih | L3 perubahan FK | Akses tersisa |
| Karyawan | 03 EMP-FR-001 | 04/07/22 | FBD profil | L1 kode dan foto | L2 masa kerja | Identitas salah |
| Divisi | 04 DIV-BR-001 | 03/22 | FBD transfer | L2 histori | L3 massal | Yatim |
| Kalender | 06 CAL-BR-001 | 07/09/10 | FBD jadwal | L2 libur masuk | Ekspor dan reminder | Kewajiban keliru |
| Absensi | 07 ATT-BR-001 | 08/10/19/22 | FBD sesi WIB | L2 batas 04.00 dan B | L3 rekonsiliasi, kamera fisik | Jam palsu |
| Izin | 09 LEV-BR-001 | 07/10/20 | FBD keputusan | L2 benturan izin | Hitung ulang rekap | Bebas salah |
| Laporan harian | 10 RPT-BR-001 | 07/19 | FBD tenggat | L2 edit dan checkout | Draf lintas akun | Laporan hilang |
| Rekap | 22 RCP-BR-004 | 20/21/27 | FBI ekspor | L2 izin dan TTL | L3 volume worker | Berkas bocor |
| Pemilik pelanggan | 13 CUS-BR-005 | 14/16 | FBD restore | L2 alih dan pemilik nonaktif | L3 backfill | Hak lama |
| Progres target | 14 TGT-BR-002 | 15/18 | FB agregasi | L2 akar kosong | Uji buka ulang | Rasio salah |
| Urutan tugas | 15 TSK-BR-004 | 14/16 | FBD revisi | L2 drag gagal | Browser sentuh | Urutan tertimpa |
| Bukti aktivitas | 16 ACT-BR-002 | 10/15/27 | BD transaksi | L2 hapus paralel | L3 arsip | Bukti hilang |
| Tindak lanjut | 17 FLW-BR-001 | 18/20 | FB jadwal | L2 alih dan status | Retry pengingat | Pesan usang |
| Planning and Events | Agenda GAP-EVT-01 | 19/20 | FBD kalender | L2 empat peran | Bandingkan MOD-06 | Hari kerja berubah |
| Metrik dashboard | 19 DSH-BR-001 | 18/24 | FB filter | L2 cakupan peran | L3 beban | Angka bocor |
| Notifikasi | 20 NTF-BR-001 | 17/23 | FBI penerima | L2 deduplikasi | Push fisik | Salah penerima |
| Audit | 21 AUD-BR-003 | 01/25 | BD snapshot | L2 ganti peran | L3 histori | Salah pelaku |
| Profil | 23 PRF-FR-002 | 01/24 | FB sesi | L2 sandi dan Google | PWA offline | Akun diambil |
| UI bersama | UI GAP-UI-01 | Semua pemakai | F FormDialog | L1 fokus | L2 Safari bertingkat | Aksi terhalang |
| Siklus file | 27 STO-BR-002 | 07/16/26 | BDI arsip | L2 hash dan izin | L3 pelepasan lokal | Bukti putus |
| Backup | 26 BKP-FR-003 | 27/25 | BI pemulihan | L3 restore terisolasi | Kunci berganti | Gagal pulih |
| Queue | 25 OPS-FR-004 | 20/22 | BI worker | L2 retry | L3 kapasitas | Efek ganda |
| Realtime | 20 NTF-BR-002 | 19/24 | FBI kanal | L2 cabut saat reconnect | L3 beban | Lintas akun |
| Skema | Modul penulis dan ID terkait | Semua pembaca | BD FK dan trigger | L2 MySQL lama dan baru | L3 DDL berisiko | Data rusak |
| Konfigurasi deploy | Rilis IMP-24A | Semua layanan | I Docker | L3 smoke dan rollback | Ukur VPS bersama | Downtime |

## Permintaan di luar roadmap

Klarifikasi hanya hal yang belum diputuskan dan berpengaruh pada hasil. Simpan checkpoint per perubahan berisi bukti pada kolom terakhir. Gabungkan jenis terkait dengan validasi tertinggi yang relevan.

| Jenis | Pastikan | Dampak dan batas kerja | Dokumen | Uji dan checkpoint |
|---|---|---|---|---|
| A Visual kecil | Tampilan yang dituju | Satu kontrol tanpa perubahan aturan | Progres saja jika desain tetap | L1 dan hasil visual aktual |
| B Defek | Reproduksi dan harapan | Akar masalah dan pemanggil | Gap dan bukti | L1 regresi sebelum dan sesudah, L2 lintas modul |
| C Komponen bersama | Interaksi yang diinginkan | Inventaris konsumen, jaga API dan fokus | Sistem desain jika kontrak berubah | L2 sampel konsumen dan browser |
| D Aturan bisnis | Keputusan, tanggal berlaku dan histori | Satu aturan serta produsen dan konsumen terkait | Spesifikasi pemilik dan keputusan | L2 kasus lama dan baru |
| E Fitur | Persetujuan, peran, penerimaan | Potongan disetujui saja | FR/BR, TC, gap dan fase | L2 integrasi dan izin |
| F Migrasi | Sumber data dan strategi pemulihan | Penulis, pembaca, backfill terisolasi | DATABASE dan rencana migrasi | L2 atau L3, bukti paritas |
| G Identitas atau akses | Matriks hak dan sesi | Server, BFF, UI dan cache | RBAC dan autentikasi | L2 penolakan dan pencabutan |
| H Arsitektur atau infrastruktur | Persetujuan dan batas lingkungan | Perubahan terkecil yang disetujui | Keputusan arsitektur dan runbook | L2 kompatibilitas, L3 rilis dan rollback |

Untuk aturan berubah, catat keputusan baru beserta sumber dan keputusan yang digantikan. Pertahankan rekam lama, tinjau FR/BR dan TC terdampak, sinkronkan dependensi, gap, jejak dan urutan fase bila perlu. Usulan berhenti sebelum implementasi. Modul baru memerlukan pemeriksaan tumpang tindih dan pembaruan indeks serta peta konteks.
