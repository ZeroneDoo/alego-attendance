# Selisih implementasi DOC-01

Gunakan [koordinator DOC-05B](PHASE_TRACEABILITY.md) dan [kartu validasi](IMPLEMENTATION_PHASES.md) untuk eksekusi. Prioritas historis di bawah mengikuti konteks audit masing-masing. GAP-031C menjaga pemilik sah terakhir termasuk setelah transfer, reaktivasi dan pemulihan dari Sampah. [Keputusan DOC-05C](BACKLOG.md) menetapkan restore oleh Admin atau pemilik sah aktif berizin. GAP-07 memerlukan satu sesi aktif, B mulai 04.00 WIB esok, kewajiban laporan tetap dan rekonsiliasi data lama.

Audit statis per paket kebutuhan. Baca FR dan BR lengkap di modul terkait untuk rincian target. Kolom dampak dan urutan adalah usulan teknis, belum diimplementasikan. Hal yang perlu diverifikasi belum tentu cacat.

| Gap | Modul | Kebutuhan | Saat ini | Target atau pemeriksaan | Frontend | Backend | Basis data | Dependensi | Risiko | Prioritas / fase |
|---|---|---|---|---|---|---|---|---|---|---|
| GAP-01 | [MOD-01](../modules/01-authentication/README.md) | AUTH-FR-001 dan AUTH-BR-001 | [Mode identitas](../architecture/AUTHENTICATION.md) hybrid membatasi E pada Google dan formulir karyawan masih mencakup A. | Pisahkan akun administratif, dukung O terkelola, sandi opsional E dan pemulihan. Verifikasi proteksi bootstrap dan pencabutan menyeluruh. | Menu akun|IdentityMode dan sesi|Audit tautan profil dan identitas | MOD-02, MOD-03 | Akses terkunci|P0 / I |
| GAP-02 | [MOD-02](../modules/02-roles-permissions/README.md) | RBAC-FR-001 dan RBAC-BR-001 | User::ROLES memuat empat peran. User hanya memberi A pengelolaan E. ManageCustomers mengizinkan SA memulihkan pelanggan. | Selaraskan hak pengelolaan O, pemulihan dan pemantauan SA di seluruh operasi. | Menu dan aksi|Middleware serta cek objek|Periksa relasi pemilik | MOD-01, MOD-03 | Eskalasi hak|P0 / I |
| GAP-03 | [MOD-03](../modules/03-employee/README.md) | EMP-FR-001 dan EMP-BR-001 | Employee::complete memeriksa arsip dan divisi. Migrasi account_lifecycle memuat archived_at. EmployeeFormModal masih menawarkan A kepada SA. | Pisahkan relasi Admin lama secara eksplisit. Verifikasi kode permanen, histori divisi, blokir penugasan dan indikator tugas. | Form dan indikator|Siklus akun dan penugasan|Petakan referensi historis | MOD-01, MOD-02, MOD-04, MOD-06 | Kehilangan bukti|P0 / II |
| GAP-04 | [MOD-04](../modules/04-division/README.md) | DIV-FR-001 dan DIV-BR-001 | DeleteDivisionUseCase memanggil repository delete dan mencatat division.deleted. Resource divisions tidak menyediakan aksi restore eksplisit. | Sediakan arsip dan pemulihan dengan transfer massal serta riwayat nama dan anggota. | Form transfer|Validasi dan transaksi|Riwayat keanggotaan | MOD-02, MOD-03 | Salah atribusi|P0 / II |
| GAP-05 | [MOD-05](../modules/05-company-settings/README.md) | CFG-FR-001 dan CFG-BR-001 | PUT work-schedule dibatasi SA. DailyReportUseCase membaca tenggat melalui DailySchedule. | Buka konfigurasi operasional untuk A, lengkapi identitas dan verifikasi versi historis. | Pengaturan|Otorisasi dan pemilihan versi|Riwayat konfigurasi | MOD-02, MOD-06, MOD-07, MOD-10 | Tenggat keliru|P1 / III |
| GAP-06 | [MOD-06](../modules/06-work-calendar/README.md) | CAL-FR-001 dan CAL-BR-001 | WorkCalendar mengutamakan libur atas jadwal. CalendarRequest memvalidasi satu tanggal libur. Rute perubahan khusus SA. | Tambahkan akses A, rentang dan hari kerja khusus, pastikan kalkulasi ulang terlacak. | Editor rentang|Resolusi kalender|Riwayat pengecualian | MOD-03, MOD-05, MOD-07, MOD-09, MOD-10 | Kewajiban salah|P1 / III |
| GAP-07 | [MOD-07](../modules/07-attendance/README.md) | ATT-FR-001 dan ATT-BR-001 | RecordAttendanceUseCase menyimpan foto dan meneruskan tanggal sekarang. AttendanceRepository::checkOut mengunci baris tanggal itu. Layanan frontend mengirim check-out. | Hubungkan laporan dan checkout lintas tanggal. Verifikasi kamera, ukuran, akurasi dan konflik sesi. | Alur kamera dan laporan|Kunci tanggal asal dan cek laporan|Periksa keunikan per hari | MOD-03, MOD-05, MOD-06, MOD-08, MOD-09, MOD-10 | Salah transaksi|P0 / V |
| GAP-08 | [MOD-08](../modules/08-attendance-correction/README.md) | COR-FR-001 dan COR-BR-001 | CorrectAttendance mencatat aktor dan evidence. AttendanceDetailModal menampilkan Origin dan Original untuk rekaman manual atau terkoreksi. Rute tulis menerima A dan SA, tanpa aksi pembatalan tersendiri. | Batasi penulis ke A, dukung pembatalan terlacak dan pindahkan informasi koreksi dari detail biasa ke riwayat khusus serta periksa retensi. | Riwayat khusus|Otorisasi dan agregasi|Jaga bukti asli | MOD-02, MOD-03, MOD-07, MOD-10 | Manipulasi histori|P0 / V |
| GAP-09 | [MOD-09](../modules/09-leave-approval/README.md) | LEV-FR-001 dan LEV-BR-001 | ManageLeave mengecualikan hari nonkerja dan menyimpan alasan pembatalan. Rute tulis hanya A dan SA. | Sediakan pengajuan E, keputusan A, batas retroaktif, status serta notifikasi. Hapus akses tulis SA. | Antrean dan badge|Transisi dan konflik|Riwayat keputusan lama | MOD-02, MOD-06, MOD-07, MOD-10 | Kewajiban ganda|P0 / IV |
| GAP-10 | [MOD-10](../modules/10-daily-report/README.md) | RPT-FR-001 dan RPT-BR-001 | DailyReportUseCase memakai kondisi open yang sama untuk can_submit dan can_edit serta menyediakan status deadline_reached. Rute catatan tersedia. | Pisahkan hak kirim dan edit, tambahkan pembukaan kembali, integrasi checkout dan verifikasi editor, draf serta notifikasi. | Editor dan draf|Pisahkan batas waktu|Audit akses tambahan | MOD-05, MOD-06, MOD-07, MOD-09, Activity CRM | Laporan hilang|P0 / V |
| GAP-11 | [MOD-11](../modules/11-performance-report/README.md) | PERF-FR-001 | Rute analitik CRM tersedia | Tahan kinerja dan evaluasi ulang frontend | Tinjau ulang|Pertahankan analitik|Tidak direncanakan | MOD-07, MOD-10 | Perluasan lingkup|ON_HOLD |
| GAP-12 | [MOD-12](../modules/12-customer-category/README.md) | CAT-FR-001 dan CAT-BR-001 | ManageCustomers memeriksa kategori arsip dan mencatat lifecycle. Rute menerima tulis SA dan A. Lifecycle mengubah archived_at. | Batasi perubahan ke A dan wajibkan transfer massal sebelum arsip, verifikasi palet dan histori. | Tab dan pemilih|Transaksi pemindahan|Referensi historis | MOD-02, pelanggan CRM | Pelanggan tanpa kategori aktif|P1 / VI |

## GAP-UI-01 · UI-HF-01

P0 untuk MOD-03, MOD-04, MOD-07, MOD-08, MOD-10, MOD-12 dan dialog bersama. Safari dilaporkan tidak responsif, host drawer lama berisiko tersembunyi. Target seluruh lapisan interaktif dan fokus pulih. Perubahan frontend menyentuh portal Radix dan fokus navigasi, tanpa dampak backend atau basis data. Risiko formulir tidak dapat ditutup perlu [QA perangkat](QA_CHECKLIST.md) dalam UI-HF-01.

## Urutan rekomendasi

Dahulukan QA UI-HF-01. I mencakup autentikasi dan pembatasan per aksi lintas modul termasuk koreksi, izin dan kategori. II menjaga histori sebelum perubahan siklus akun dan divisi. III menetapkan versi pengaturan dan kalender sebagai prasyarat IV izin. V menguji absensi, koreksi dan laporan bersama sebelum VI kategori. MOD-11 tetap ON_HOLD.

## Risiko migrasi Admin lama

User::profileReady dan formulir karyawan masih mengenal hubungan lama. Inventarisasi akun, tautan Employee, pemilik transaksi, penugasan dan bukti terlebih dahulu. Tentukan pemetaan eksplisit dan cara pemulihan, bandingkan jumlah transaksi serta atribusi sebelum dan sesudah. Jangan memutus relasi atau memindahkan histori secara diam-diam.

## DOC-02 · Selisih CRM

Status PARTIAL dan NOT_VERIFIED untuk tiap paket. Dampak teknis serta urutan merupakan usulan dalam lingkup CRM setelah fondasi akun dan hak akses. Prioritas P0 melindungi izin, transaksi dan histori.

| Gap dan modul | Kebutuhan | Saat audit | Target | Frontend | Backend | Basis data | Dependensi | Risiko | Prioritas / urutan |
|---|---|---|---|---|---|---|---|---|---|
| GAP-13 [MOD-13](../modules/13-customer/README.md) | CUS-FR-001, CUS-FR-002, CUS-BR-001, CUS-BR-002, CUS-BR-003 | Kode PLG- dan izin berbasis pembuat termasuk akses tulis SA. Satu PIC. Pencocokan name_key atau WhatsApp pada pelanggan nonarsip | CUS0001 stabil, pemilik terpisah, SA memantau, kontak jamak, empat status, deteksi lebih luas dan arsip dengan peringatan | PIC, detail bertab dan konfirmasi | Cek pemilik, duplikat dan relasi target aktif | Petakan kode lama, kontak, status dan histori pemilik | MOD-02, MOD-03, MOD-12 | Putusnya histori atau hak lama tetap aktif | P0 / 1 |
| GAP-14 [MOD-14](../modules/14-target/README.md) | TGT-FR-001, TGT-FR-002, TGT-BR-001, TGT-BR-002, TGT-BR-003 | Satu customer_id, pembuat sebagai pengelola E, anggota melalui members. Progres merata-ratakan persentase akar termasuk anak | Banyak pelanggan, pemilik E, akses dicabut saat keluar, progres hanya akar selesai dan angka capaian terpisah | Sembunyikan kode, preferensi dan kartu capaian | Hak pemilik, konfirmasi arsip dan hitung ulang server | Pertahankan relasi lama, perluas asosiasi dan nilai capaian | MOD-03, MOD-13, MOD-15 | Akses tersisa atau progres historis berubah | P0 / 2 |
| GAP-15 [MOD-15](../modules/15-task-subtask/README.md) | TSK-FR-001, TSK-FR-002, TSK-BR-001, TSK-BR-002, TSK-BR-003 | ManageTasks mengelompokkan A dan SA. Penerima mendapat move, update mengikuti pembuat tugas atau target. Bukti selalu diperiksa pada akar. Kode dan Perlu Aktivitas masih digunakan | SA pantau saja, edit penerima berizin, bukti dapat diatur, indikator aksesibel dan notifikasi | Pertahankan Sheet, Kanban serta antrean saat mengganti pemilih dan ikon | Otorisasi ulang per operasi, kunci revisi, rekonsiliasi anak dan Sampah | Periksa konfigurasi bukti, pelanggan tugas dan riwayat penerima | MOD-03, MOD-14, MOD-16, MOD-20 | Rollback menimpa drag berikut atau bukti hilang | P0 / 3 |
| GAP-16 [MOD-16](../modules/16-activity/README.md) | ACT-FR-001, ACT-FR-002, ACT-BR-001, ACT-BR-002 | Form berjudul dengan jenis lama. Pemeriksaan penulis di ManageActivity khusus E. Jalur hapus memanggil rekonsiliasi dan UI memperingatkan tugas dapat terbuka kembali | Tanpa judul, sepuluh jenis, izin penulis, alasan A, larang hapus bukti terakhir dan jaga satu sumber | Editor, kamera, lokasi sukarela dan pratinjau | Jaga transaksi complete_task, audit alasan dan lindungi bukti serentak | Petakan jenis lama, pertahankan waktu, lampiran dan rujukan | MOD-10, MOD-13, MOD-14, MOD-15 | Kehilangan bukti atau perubahan karya E | P0 / 3 bersama tugas |
| GAP-17 [MOD-17](../modules/17-follow-up/README.md) | FLW-FR-001, FLW-FR-002, FLW-BR-001, FLW-BR-002 | Tanggal dan catatan opsional. Analitik membaca jadwal terisi dan menyaring konteks arsip | Status eksplisit, riwayat jadwal, tanggung jawab, hasil melalui aktivitas baru dan pengingat tunggal | Aksi lini masa dan agenda | Transisi berizin, idempotensi pengingat dan hasil | Petakan jadwal lama tanpa mengasumsikan status, simpan histori dan hubungan hasil | MOD-03, MOD-16, MOD-20 | Pengingat ganda atau jadwal menghilang | P1 / 4 |
| GAP-18 [MOD-18](../modules/18-crm-analytics/README.md) | ANA-FR-001, ANA-FR-002, ANA-BR-001, ANA-BR-002 | 5.6A memakai active_customers khusus A dan SA, last_7_days dan pengingat H+3. productivity tersedia | Ringkasan dasbor sesuai hak, minggu kalender dan jadwal hari ini, tanpa penilaian | Chart dan filter bersama, pertahankan pengingat kini | Jaga tujuh kontrak, bedakan status pelanggan dari kategori, hindari penggandaan tugas | Periksa agregasi relasi jamak dan jadwal, kebutuhan skema belum diputuskan | MOD-13–17, MOD-19 | Kebocoran cakupan atau hitungan ganda | P1 / 5 |

### Bukti per gap

- GAP-13 · [ManageCustomers](../../backend/app/UseCases/ManageCustomers.php), [CustomerRepository](../../backend/app/Repositories/CustomerRepository.php), [CustomerRequest](../../backend/app/Http/Requests/CustomerRequest.php), [CustomerDialog.tsx](../../frontend_v2/features/customer/presentation/CustomerDialog.tsx)
- GAP-14 · [ManageTargets](../../backend/app/UseCases/Target/ManageTargets.php), [StoreTargetRequest](../../backend/app/Http/Requests/Target/StoreTargetRequest.php), [TargetRepository](../../backend/app/Repositories/TargetRepository.php), [GetTargetProgressUseCase](../../backend/app/UseCases/Target/GetTargetProgressUseCase.php), [TargetDialog.tsx](../../frontend_v2/features/target/presentation/TargetDialog.tsx)
- GAP-15 · [ManageTasks](../../backend/app/UseCases/Target/ManageTasks.php), [GetTargetProgressUseCase](../../backend/app/UseCases/Target/GetTargetProgressUseCase.php), [TaskRows.tsx](../../frontend_v2/features/target/presentation/TaskRows.tsx), [movement.ts](../../frontend_v2/features/target/data/movement.ts), [useTasks.ts](../../frontend_v2/features/target/presentation/hooks/useTasks.ts)
- GAP-16 · [ManageActivity](../../backend/app/UseCases/Activity/ManageActivity.php), [ActivityRequest](../../backend/app/Http/Requests/Activity/ActivityRequest.php), [ActivityForm.tsx](../../frontend_v2/features/activity/presentation/ActivityForm.tsx)
- GAP-17 · [ActivityRequest](../../backend/app/Http/Requests/Activity/ActivityRequest.php), [CrmAnalyticsRepository](../../backend/app/Repositories/CrmAnalyticsRepository.php), [ActivityForm.tsx](../../frontend_v2/features/activity/presentation/ActivityForm.tsx)
- GAP-18 · [GetCrmAnalytics](../../backend/app/UseCases/Crm/GetCrmAnalytics.php), [AnalyticsFilter](../../backend/app/UseCases/Crm/AnalyticsFilter.php), [CrmAnalyticsRepository](../../backend/app/Repositories/CrmAnalyticsRepository.php), [AnalyticsRequest](../../backend/app/Http/Requests/Target/AnalyticsRequest.php)

Pertahankan proyeksi antrean 5.5 saat konflik revisi. Gunakan TSK-TC-002 sebagai regresi sebelum perubahan pemilih atau perhitungan. Bandingkan [kontrak 5.6A](../modules/18-crm-analytics/API.md) dengan ANA-TC-001 sebelum mengubah agregasi. Jangan menjumlahkan statistik penerima.

## DOC-02.1 dan DOC-03

Keputusan bisnis APPROVED kecuali bagian yang ditandai lain. Pengujian NOT_VERIFIED. Prioritas dan dampak teknis adalah PROPOSED. Urutan lengkap di [backlog](BACKLOG.md). Status mengacu pada fungsi utama di jalur yang diperiksa.

| Gap dan rujukan | Bukti saat audit | Target dan dampak frontend | Backend dan data yang perlu ditinjau | Dependensi dan risiko | Prioritas |
|---|---|---|---|---|---|
| GAP-CRM-01 · CUS-BR-004, TGT-BR-004–007 | [ManageTargets](../../backend/app/UseCases/Target/ManageTargets.php) masih memakai pembuat, [ManageCustomers](../../backend/app/UseCases/ManageCustomers.php) memeriksa created_by | Pisahkan alih pemilik dan tautan, indikator nonaktif serta capaian aktual | Cek anggota aktif, histori kepemilikan, aturan angka dan audit | MOD-03, MOD-13–14. Hak tertinggal atau hilang | P0 |
| GAP-CRM-02 · TSK-BR-004, ACT-BR-003, FLW-BR-003, ANA-BR-003 | [ManageTasks](../../backend/app/UseCases/Target/ManageTasks.php) merekonsiliasi induk. [Query CRM](../../backend/app/Repositories/CrmAnalyticsRepository.php) menyaring target arsip, tidak membuktikan penangguhan dan pemulihan jadwal | Pertahankan proyeksi antrean dan bukti, cegah edit arsip, selaraskan progres | Verifikasi transaksi pembukaan ulang, revisi, bukti dan jadwal tertunda | MOD-14–18, MOD-20. Risiko bukti ganda atau pengingat usang | P0 |
| GAP-19 · DSH-FR-001–003, DSH-BR-001–002 | PARTIAL. [ManagementSummary](../../frontend_v2/features/dashboard/presentation/components/ManagementSummary.tsx) membaca absensi dan laporan | Tab, panel per peran, drawer dan alur checkout terintegrasi | Selaraskan agregasi dan validasi tanggal kerja, gunakan ulang sumber data | MOD-07–10, MOD-18, MOD-24–27. Risiko data lintas peran | P1 |
| GAP-20 · NTF-FR-001–002, NTF-BR-001–002 | NOT_IMPLEMENTED untuk kotak masuk terpusat pada [rute](../../backend/routes/api.php) | Lonceng, daftar, tautan dan preferensi per perangkat | Evaluasi penyimpanan pesan, deduplikasi, jadwal dan retensi | MOD-01, MOD-23, sumber bisnis. Risiko spam dan kebocoran | P1 |
| GAP-21 · AUD-FR-001–003, AUD-BR-001–002 | PARTIAL. [AuditRepository](../../backend/app/Repositories/AuditRepository.php) membaca nama dan peran kini | Filter pelaku, ekspor aman dan indikator | Snapshot, sanitasi, pencatatan unduh dan retensi. Jangan mengarang isi historis | MOD-01–02 dan seluruh mutasi. Salah atribusi | P0 |
| GAP-22 · RCP-FR-001–003, RCP-BR-001–002 | NOT_IMPLEMENTED untuk [rekap terpadu](../modules/22-recap-export/README.md). Rute daftar tersedia | Menu bersama, opsi dan riwayat | Generator, worker, data historis dan berkas privat kedaluwarsa | MOD-03–10, MOD-20–21. Risiko salah hitung dan akses berkas | P1 |
| GAP-23 · PRF-FR-001–004, PRF-BR-001–002 | PARTIAL. [Topbar](../../frontend_v2/components/layout/topbar.tsx) dan perubahan sandi SA tersedia | Profil mandiri, avatar manual, perangkat dan Push | Petakan sesi dan cabut akses terkait, verifikasi penyimpanan avatar | MOD-01–03, MOD-20. Sesi tertinggal | P0 |
| GAP-RT-01 · NTF-BR-002, PRF-FR-003 | [Compose](../../docker-compose.yml) memuat scheduler tanpa layanan Reverb dan worker tersendiri | Rekonsiliasi event, pemulihan koneksi dan PWA opsional | Otorisasi kanal privat, queue database, kedaluwarsa subscription dan kapasitas VPS | MOD-15, MOD-19–23. Konflik revisi dan beban VPS | P1 |

## DOC-03.1 dan DOC-04

Keputusan bisnis APPROVED, pengujian NOT_VERIFIED. Dampak serta prioritas teknis PROPOSED. Bukti rinci ada di tiap modul.

| Gap | Saat audit | Target dan dampak | Risiko dan ketergantungan | Prioritas |
|---|---|---|---|---|
| GAP-031A · AUD-BR-003, PRF-BR-003 | PARTIAL. [Identitas saat baca](../../backend/app/Repositories/AuditRepository.php), JWT dan [token](../../backend/app/Services/ApplicationSessions.php) | Pisahkan snapshot lama dan status kini. Periksa pencabutan BFF, kanal, Push dan cache lintas perangkat | MOD-01, MOD-21, MOD-23. Salah atribusi atau sesi hidup kembali | P0 |
| GAP-031B · RCP-BR-003, RCP-BR-004 | PARTIAL untuk data sumber. [Laporan](../../backend/app/UseCases/DailyReport/DailyReportUseCase.php) masih memakai gerbang kirim dan edit bersama | Samakan kewajiban lintas libur dan tengah malam, legenda, riwayat milik pemohon serta retensi | MOD-06–10, MOD-20, MOD-22. Salah rekap atau akses silang | P0 |
| GAP-031C · CUS-BR-005, TGT-BR-002 | PARTIAL. [Progres](../../backend/app/UseCases/Target/GetTargetProgressUseCase.php) menghitung kontribusi anak. Pelanggan masih berbasis pembuat | Server hanya menghitung tugas utama selesai, pertahankan progres anak di kartu dan pemilik sah terakhir saat pemulihan | MOD-03, MOD-13–16. Hak berpindah keliru atau revisi tertimpa | P0 |
| GAP-24 · [USG-BR-001](../modules/24-application-usage/README.md), USG-BR-002 | PARTIAL. Agregat kunjungan dan sesi tersedia | Presence per perangkat, durasi estimasi, kontrol satu sesi, agregasi dan retensi bertingkat | MOD-23, realtime. Salah hitung dan kebocoran aktivitas | P1 |
| GAP-25 · [OPS-FR-001](../modules/25-error-logs-system-health/README.md) sampai OPS-FR-006 | PARTIAL. Metrik rute dan probe terbatas | Kelompok galat aman, histori, kolektor terbatas, observasi antrean serta mode manual dengan akses darurat | MOD-20–21, kapasitas VPS. Risiko rahasia bocor atau terkunci | P0 |
| GAP-26 · [BKP-FR-001](../modules/26-backup-recovery/README.md) sampai BKP-FR-004 | NOT_IMPLEMENTED untuk pengelolaan terpadu. Ada petunjuk manual | Layanan tujuan terisolasi, enkripsi, verifikasi berjenjang dan latihan restore | MOD-25, MOD-27. Risiko Partial dilaporkan sukses atau sesi lama kembali | P0 |
| GAP-27 · [STO-FR-003](../modules/27-storage-management/README.md), STO-BR-002, STO-FR-004 | PARTIAL. Foto JPEG privat, tanpa bukti alur arsip terpadu | WebP baru, inventaris, dry-run, pemulihan, karantina dan arsip independen per objek | MOD-07–09, MOD-16, MOD-26. Hilangnya bukti atau akses isi tanpa izin | P0 |

## DOC-05A · Indeks pemilik kanonis

Gunakan tabel ini untuk status audit terkini, sedangkan uraian sebelumnya menyimpan konteks historis. Satu ID gap dapat mencakup beberapa kebutuhan. Untuk setiap baris, gabungkan ID kebutuhan dengan kolom bukti, target, dependensi, dampak dan tindakan pada [matriks](IMPLEMENTATION_MATRIX.md), serta skenario pada [peta tes](TEST_COVERAGE_MATRIX.md). Risiko L/M/H mengikuti [audit data](DATA_COMPATIBILITY_AUDIT.md). Ringkasan gap mengambil prioritas dan risiko tertinggi anggotanya. Sinyal M konflik langsung didahulukan, lalu V perlu verifikasi, N belum ditemukan, P parsial dan H ditahan. Seluruh pengujian NOT_VERIFIED. Penanda kelas tidak menyatakan kesiapan rilis.

| Pemilik | ID tetap | Referensi kebutuhan | Fokus remediasi | Sinyal | Prioritas | Migrasi |
|---|---|---|---|---|---|---|
| 01 | GAP-01 | AUTH-FR-001, AUTH-BR-001 | Identitas dan pengelolaan akun terpisah | M | P0 | H |
| 02 | GAP-02 | RBAC-FR-001, RBAC-BR-001 | Izin per objek di UI dan server | M | P0 | M |
| 03 | GAP-03 | EMP-FR-001, EMP-BR-001 | Masa kerja, foto dan histori akun | P | P1 | H |
| 04 | GAP-04 | DIV-FR-001, DIV-BR-001 | Transfer dan arsip divisi | M | P1 | H |
| 05 | GAP-05 | CFG-FR-001, CFG-BR-001 | Identitas perusahaan dan hak jadwal | M | P1 | H |
| 06 | GAP-06 | CAL-FR-001, CAL-BR-001 | Kalender dan kewajiban efektif | M | P1 | H |
| 07 | GAP-07 | ATT-FR-001, ATT-BR-001, DSH-BR-002 | Checkout tanggal asal dan laporan prasyarat | M | P0 | H |
| 08 | GAP-08 | COR-FR-001, COR-BR-001 | Koreksi A beralasan dan histori privat | M | P0 | H |
| 09 | GAP-09 | LEV-FR-001, LEV-BR-001 | Pengajuan E dan keputusan A | M | P1 | H |
| 10 | GAP-10 | RPT-FR-001, RPT-BR-001 | Kirim, edit dan buka ulang terpisah | M | P1 | H |
| 11 | GAP-11 | PERF-FR-001 | Tahan evaluasi dan peringkat | H | – | L |
| 12 | GAP-12 | CAT-FR-001, CAT-BR-001 | Transfer pelanggan saat arsip kategori | M | P1 | H |
| 13 | GAP-13 | CUS-FR-001, CUS-FR-002, CUS-BR-002, CUS-BR-003 | PIC, duplikasi dan status relasi | M | P2 | H |
| 14 | GAP-14 | TGT-FR-001, TGT-FR-002, TGT-BR-001, TGT-BR-002, TGT-BR-003, TGT-BR-005 | Rasio akar dan angka capaian | M | P1 | H |
| 15 | GAP-15 | TSK-FR-001, TSK-FR-002, TSK-BR-001, TSK-BR-003 | Izin tugas, alternatif indikator dan bukti | M | P0 | H |
| 16 | GAP-16 | ACT-FR-001, ACT-FR-002, ACT-BR-001 | Penulis, tipe dan waktu aktivitas | M | P2 | M |
| 17 | GAP-17 | FLW-FR-001, FLW-BR-001, FLW-BR-002 | Jadwal berstatus serta hasil baru | M | P2 | M |
| 18 | GAP-18 | ANA-FR-001, ANA-FR-002, ANA-BR-001, ANA-BR-003, DSH-FR-002 | Filter dan ringkasan operasional | P | P2 | M |
| 19 | GAP-19 | DSH-FR-001, DSH-FR-003, DSH-BR-001 | Panel per peran dan shortcut | P | P2 | M |
| 20 | GAP-20 | FLW-FR-002, NTF-FR-001, NTF-FR-002, NTF-BR-001 | Kotak masuk dan pengingat relevan | N | P2 | M |
| 21 | GAP-21 | AUD-BR-001, AUD-FR-001, AUD-BR-002, AUD-FR-003 | Audit terbatas dengan histori terjaga | P | P1 | H |
| 22 | GAP-22 | RCP-FR-001, RCP-BR-001, RCP-FR-002, RCP-FR-003, RCP-BR-002, RCP-BR-003 | Generator dan hasil berizin | N | P1 | H |
| 23 | GAP-23 | PRF-BR-001, PRF-FR-001, PRF-BR-002, PRF-FR-002, PRF-FR-003 | Profil dan perangkat mandiri | M | P1 | H |
| 24 | GAP-24 | USG-FR-001, USG-FR-002, USG-BR-001, USG-FR-003 | Presence dan statistik privat | M | P2 | H |
| 25 | GAP-25 | OPS-FR-001, OPS-BR-001, OPS-FR-002, OPS-BR-002, OPS-FR-003, OPS-FR-004, OPS-FR-005, OPS-FR-006 | Error, health dan maintenance manual | V | P1 | H |
| 26 | GAP-26 | BKP-FR-001, BKP-BR-001, BKP-FR-002, BKP-BR-002, BKP-FR-003, BKP-FR-004 | Backup terenkripsi dan restore teruji | V | P0 | H |
| 27 | GAP-27 | STO-FR-001, STO-FR-002, STO-BR-001, STO-FR-003, STO-BR-002, STO-FR-004 | Bukti, inventaris dan arsip terkendali | M | P1 | H |
| 01 | GAP-031A | AUD-FR-002, AUD-BR-003, PRF-BR-003, USG-BR-002 | Sesi dan sumber identitas audit | M | P0 | H |
| 22 | GAP-031B | RCP-BR-004 | Privasi rekap. Legenda tercakup di GAP-22 | N | P1 | M |
| 13 | GAP-031C | CUS-BR-005 | Pemilik sesudah pemulihan. Formula ke GAP-14 | V | P1 | H |
| 14 | GAP-CRM-01 | CUS-BR-001, CUS-BR-004, TGT-BR-004, TGT-BR-006 | Alih pemilik dan relasi pelanggan | M | P0 | H |
| 15 | GAP-CRM-02 | TGT-BR-007, TSK-BR-002, TSK-BR-004, ACT-BR-002, ACT-BR-003, FLW-BR-003 | Lindungi bukti saat rekonsiliasi | M | P0 | H |
| 20 | GAP-RT-01 | NTF-BR-002, PRF-FR-004 | Kanal dan cache privat | N | P2 | M |
| UI | GAP-UI-01 | UI-HF-01 | Interaksi Safari belum dikonfirmasi | V | P1 | L |
| Agenda | GAP-EVT-01 | Agenda tanpa MOD | Kalender agenda mandiri | N | P2 | M |

GAP-EVT-01 baru berdasar [cakupan agenda](../product/ROADMAP.md). [Audit kontrak](ARCHITECTURE_AUDIT.md) tidak menemukan kalender agenda dalam rute dan navigasi. Butuh kendali A, pantauan SA, pengujian larangan E dan O, ketergantungan MOD-19 dan MOD-20 serta isolasi MOD-06. GAP-UI-01 mengikuti [checklist Safari](UI_MIGRATION_AUDIT.md). Risiko UI pada audit data rendah karena tidak membutuhkan migrasi data.

Belum ada gap historis yang dapat ditutup seluruhnya. Perlindungan peran audit pusat, filter agregasi tugas bersama, penguncian versi, indikator penutupan drawer dan rekonsiliasi anak sudah memiliki bukti kode. Cakupan induknya masih memiliki kebutuhan lain. GAP-031A menempatkan pencabutan pada MOD-01 dan menggunakan MOD-21 untuk snapshot. GAP-031C tidak lagi mengulang perbaikan formula GAP-14. Ruang lingkup P0 untuk verifikasi backup adalah prasyarat keselamatan sebelum migrasi berisiko, bukan seluruh antarmuka backup.

## GAP-01 setelah IMP-01A

[Verifikasi lokal](../PROGRESS.md#imp-01a-identity) menutup bagian pemetaan identitas backend. Profil A lama dipertahankan sebagai sejarah dan dikeluarkan dari pengelolaan E. A lama dengan arsip tertahan untuk peninjauan. Risiko transisi berupa akun A yang tidak lagi tampil di daftar karyawan. Pengelolaan A/O terpisah belum tersedia. GAP tetap terbuka untuk proteksi SA dan sesi 01B serta pengelolaan dan pemulihan 01D.

## GAP-01 setelah IMP-01B

[Proteksi siklus akun](../PROGRESS.md#imp-01b-lifecycle) lulus untuk lingkup backend dan DB lokal. Migrasi wajib sebelum mengandalkan proteksi SQL. Tahan instalasi lama berisi akun tanpa tepat satu identitas SA kanonis. Jangan memilih atau menggabungkan akun secara otomatis. GAP tetap terbuka untuk sesi lintas kanal 02B dan pengelolaan akun 01D.

## GAP-02 setelah IMP-02A

[Gerbang awal](../PROGRESS.md#imp-02a-final) lulus lokal. Mutasi CRM, koreksi dan izin oleh SA ditolak. A mengelola jadwal dan kalender. Akses teknis tidak membuka berkas bisnis. Pembatasan sementara tetap berlaku saat izin belum dapat dibuktikan. Uji ulang pengelolaan O di 01D, pemulihan pelanggan oleh pemilik di 11A, akses setelah alih target di 12A serta penghapusan karya E dengan alasan dan perlindungan bukti di 13B. Jangan membuka aksi melalui klien lama sebelum pemeriksaan server tersedia.

## IMP-03A · GAP-21 dan GAP-031A

[Bagian identitas audit](../PROGRESS.md#imp-03a-a) teruji lokal. Histori tanpa snapshot tetap tidak diketahui. Retensi, ekspor, cakupan kejadian dan pencabutan sesi tetap terbuka pada kartu masing-masing.

## GAP-031A setelah IMP-02B

[Cakupan REST](../PROGRESS.md#imp-02b) selesai lokal tanpa perubahan schema. Sisa bukti berupa browser dua perangkat, kanal privat IMP-17A, profil perangkat IMP-18A, Push dan tindakan Operator IMP-19B. Tidak ada hak lintas akun baru.

## GAP-03 dan GAP-08 · IMP-03B

[Proteksi induk](../PROGRESS.md#imp-03b) menutup jalur cascade profil, absensi, penugasan dan aktivitas serta pemutusan divisi selama profil masih merujuknya. Migrasi aktual tertunda. Penyelesaian siklus karyawan mengikuti IMP-01C dan aturan koreksi mengikuti IMP-07A.

## IMP-04A · GAP-UI-01 tetap terbuka

Pemulihan fokus pemicu tanpa fokus awal telah diperbaiki pada fixture Chrome. Kegagalan klik atau tutup di Safari belum direproduksi. Lanjutkan [QA perangkat](QA_CHECKLIST.md#imp-04a-iphone) sebelum menutup UI-HF-01. Jangan mengubah z-index, pointer atau inert tanpa hasil hit-test yang mendukung.

## GAP-UI-01 · Delta IMP-04A.1

Lingkup lokal UI-HF-01 selesai. Dua cacat pemulihan fokus lulus regresi pada Chromium dan WebKit. Verifikasi fisik laporan klik macet tetap terbuka untuk rilis. Tidak memblokir subfase independen. [Bukti](../PROGRESS.md#imp-04a1).
