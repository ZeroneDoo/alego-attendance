# Matriks implementasi DOC-05A

Satu baris per FR atau BR sesuai urutan definisi. ID modul, bukti, dependensi dan kandidat tes pada kepala bagian berlaku untuk baris di bawahnya. B = backend, F = frontend, D = basis data, X = integrasi, Σ = hasil statis kebutuhan. I IMPLEMENTED, P PARTIAL, M MISMATCH, N NOT_IMPLEMENTED, V NEEDS_VERIFICATION, H ON_HOLD dan – atau - berarti N/A. N berarti tidak ditemukan dalam lingkup sumber yang diperiksa. M menunjukkan konflik langsung. I hanya untuk aturan yang cocok secara statis. Status modul lama tetap agregat.

Bisnis APPROVED kecuali H dan usulan atau pertanyaan yang disebut eksplisit di spesifikasi. Seluruh baris NOT_VERIFIED untuk eksekusi. TC adalah skenario penerimaan terpisah di [matriks tes](TEST_COVERAGE_MATRIX.md), bukan kebutuhan tambahan. Tes terkait menunjukkan jalur terdekat, bukan jaminan cakupan. Angka 0–3 berarti P0–P3, risiko migrasi L LOW, M MEDIUM, H HIGH. Prioritas H ditulis - karena ditahan. Kode gap merujuk [register](IMPLEMENTATION_GAPS.md). Bukti umum untuk seluruh bagian adalah [rute Laravel](../../backend/routes/api.php), [navigasi](../../frontend_v2/lib/navigation.ts) dan [migrasi](../../backend/database/migrations/).

## [MOD-01 · Autentikasi dan akun](../modules/01-authentication/README.md)

Bukti [DatabaseSeeder.php](../../backend/database/seeders/DatabaseSeeder.php) · [ManageAccounts.php](../../backend/app/UseCases/Account/ManageAccounts.php) · [User.php](../../backend/app/Models/User.php) · [IdentityMode.php](../../backend/app/Services/IdentityMode.php) · [ApplicationSessions.php](../../backend/app/Services/ApplicationSessions.php) · [auth.ts](../../frontend_v2/lib/auth.ts) · [bff-handler.ts](../../frontend_v2/lib/api/bff-handler.ts) · [EmployeeFormModal.tsx](../../frontend_v2/features/employee/presentation/components/EmployeeFormModal.tsx)

Tes terkait [AccountTest.php](../../backend/tests/Feature/AccountTest.php) · [GoogleTest.php](../../backend/tests/Feature/GoogleTest.php). Dependensi 02, 03, 23.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| AUTH-FR-001 | M M P P M | 0 / H | GAP-01 | Seeder SA dan O dengan pemeriksaan identitas, tanpa signup publik. Hybrid SA credentials, O/A/E Google. Profil A juga dibuat lewat karyawan | Pisahkan akun admin, izinkan pengelolaan O dan sandi opsional E, lengkapi pemulihan email | Jaga Google subject dan akses SA saat transisi |
| AUTH-BR-001 | P P V P P | 0 / H | GAP-01 | managedRoles mengecualikan SA. resolve menolak nonaktif, revoke menghapus token. Admin masih terkait profil E, keunikan SA lintas jalur belum terbukti | Pastikan satu SA, cabut seluruh sesi dan lepaskan kewajiban non-E | Petakan transaksi profil lama tanpa menghapus riwayat |

## [MOD-02 · Peran dan izin](../modules/02-roles-permissions/README.md)

Bukti [RoleMiddleware.php](../../backend/app/Http/Middleware/RoleMiddleware.php) · [navigation.ts](../../frontend_v2/lib/navigation.ts) · [User.php](../../backend/app/Models/User.php) · [ManageTasks.php](../../backend/app/UseCases/Target/ManageTasks.php) · [ManageCustomers.php](../../backend/app/UseCases/ManageCustomers.php)

Tes terkait [AccountTest.php](../../backend/tests/Feature/AccountTest.php) · [TaskWorkflowTest.php](../../backend/tests/Feature/TaskWorkflowTest.php). Dependensi 01, 03, 13–16, 21.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| RBAC-FR-001 | M M P M M | 0 / M | GAP-02 | Empat peran tetap. UI settings SA saja dan jalur mutasi CRM menerima SA. O tidak termasuk managedRoles | Samakan izin server dan UI per aksi termasuk pemulihan | Pertahankan akses baca dan sesi sah |
| RBAC-BR-001 | P P - P P | 0 / M | GAP-02 | Audit hanya O di UI dan rute. TargetRepository::eligible memilih E aktif. Hak O pada berkas dan seluruh jalur assignment perlu regresi | Batasi penerima ke E aktif dan akses teknis ke metadata | Jangan cabut histori penugasan |

## [MOD-03 · Karyawan](../modules/03-employee/README.md)

Bukti [EmployeeController.php](../../backend/app/Http/Controllers/API/Data/EmployeeController.php) · [EmployeeRepository.php](../../backend/app/Repositories/EmployeeRepository.php) · [UpdateEmployeeUseCase.php](../../backend/app/UseCases/Employee/UpdateEmployeeUseCase.php) · [UpdateEmployeeRequest.php](../../backend/app/Http/Requests/Employee/UpdateEmployeeRequest.php) · [EmployeeFormModal.tsx](../../frontend_v2/features/employee/presentation/components/EmployeeFormModal.tsx) · [create_employees_table.php](../../backend/database/migrations/2026_11_03_100318_create_employees_table.php)

Tes terkait [AccountTest.php](../../backend/tests/Feature/AccountTest.php) · [employee-avatar.test.mjs](../../frontend_v2/tests/employee-avatar.test.mjs). Dependensi 01, 04, 06, 15, 23.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| EMP-FR-001 | P P P V P | 1 / M | GAP-03 | EMP dengan padding, kode unik sementara nullable, position teks, division_id, telepon, join_date dan unggah foto | Pertahankan format EMP0001 dan satu divisi. Pisahkan profil admin dan validasi hak foto pribadi | Jangan daur ulang kode. Avatar lama dihapus setelah ganti, cek referensi lain |
| EMP-BR-001 | P P P P P | 1 / H | GAP-03 | lifecycle mengubah archived_at tanpa prasyarat transfer pekerjaan pada controller. Filter operational memilih E aktif | Pastikan arsip langsung, pemutusan sesi, blokir penugasan, indikator ambar dan alih tanpa kehilangan histori | Periksa seluruh penerima lama serta tanggal efektif |

## [MOD-04 · Divisi](../modules/04-division/README.md)

Bukti [StoreDivisionRequest.php](../../backend/app/Http/Requests/Division/StoreDivisionRequest.php) · [DivisionRepository.php](../../backend/app/Repositories/DivisionRepository.php) · [DeleteDivisionUseCase.php](../../backend/app/UseCases/Division/DeleteDivisionUseCase.php) · [DivisionFormModal.tsx](../../frontend_v2/features/division/presentation/components/DivisionFormModal.tsx)

Tes terkait [AccountTest.php](../../backend/tests/Feature/AccountTest.php) · [ui-s4-table.test.mjs](../../frontend_v2/tests/ui-s4-table.test.mjs). Dependensi 02, 03.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| DIV-FR-001 | P P P V P | 1 / M | GAP-04 | Nama required unique dan deskripsi nullable, filter is_active | Pastikan perbandingan tanpa kapitalisasi dan hitungan anggota aktif otomatis | Periksa collation dan benturan ejaan |
| DIV-BR-001 | M M M M M | 1 / H | GAP-04 | destroy dan log division.deleted tanpa rute pemulihan khusus | Transfer aktif massal sebelum arsip, simpan nama dan anggota lama, sediakan restore | Jangan hapus identitas yang dirujuk laporan |

## [MOD-05 · Pengaturan perusahaan](../modules/05-company-settings/README.md)

Bukti [WorkSchedule.php](../../backend/app/Models/WorkSchedule.php) · [UpdateWorkScheduleUseCase.php](../../backend/app/UseCases/WorkSchedule/UpdateWorkScheduleUseCase.php) · [WorkSchedulePage.tsx](../../frontend_v2/features/work-schedule/presentation/WorkSchedulePage.tsx) · [create_work_schedules_table.php](../../backend/database/migrations/2026_12_16_000000_create_work_schedules_table.php) · [DailySchedule.php](../../backend/app/Services/DailySchedule.php)

Tes terkait [WorkScheduleTest.php](../../backend/tests/Feature/WorkScheduleTest.php) · [work-schedule.test.mjs](../../frontend_v2/tests/work-schedule.test.mjs). Dependensi 02, 06, 07, 10.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| CFG-FR-001 | M M P M M | 1 / M | GAP-05 | Jam awal 09–16 dan tenggat ada. PUT dan settings SA saja. Profil perusahaan terpadu belum ditemukan | Izinkan A mengatur operasi, identitas dan logo untuk SA | Migrasikan nilai aktif tanpa mengubah snapshot |
| CFG-BR-001 | P P P P P | 1 / H | GAP-05 | Snapshot harian dan deadline tersedia. Validasi GPS terpisah dari jam | Periksa versi efektif dan sediakan peringatan akurasi tanpa penalti | Jangan terapkan jadwal baru ke masa lalu |

## [MOD-06 · Kalender kerja](../modules/06-work-calendar/README.md)

Bukti [WorkCalendar.php](../../backend/app/Services/WorkCalendar.php) · [ManageCalendar.php](../../backend/app/UseCases/WorkSchedule/ManageCalendar.php) · [CalendarPanels.tsx](../../frontend_v2/features/work-schedule/presentation/CalendarPanels.tsx) · [create_work_calendar.php](../../backend/database/migrations/2026_12_22_000001_create_work_calendar.php)

Tes terkait [WorkScheduleTest.php](../../backend/tests/Feature/WorkScheduleTest.php) · [work-schedule.test.mjs](../../frontend_v2/tests/work-schedule.test.mjs). Dependensi 03, 05, 07, 09, 10.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| CAL-FR-001 | M M P M M | 1 / M | GAP-06 | range 1–5 sebagai awal dan libur tunggal, rute tulis SA | Tambahkan A, rentang dan hari kerja khusus global | Jaga keunikan tanggal, penyedia impor opsional belum diverifikasi |
| CAL-BR-001 | M P V M M | 1 / H | GAP-06 | classify memprioritaskan libur, DailyReportUseCase tetap menganggap nonkerja optional setelah masuk | Alasan wajib, evaluasi ulang kewajiban termasuk izin dan masuk libur | Pertahankan transaksi dan tanggal WIB |

## [MOD-07 · Absensi](../modules/07-attendance/README.md)

Bukti [RecordAttendanceUseCase.php](../../backend/app/UseCases/Attendance/RecordAttendanceUseCase.php) · [AttendanceRepository.php](../../backend/app/Repositories/AttendanceRepository.php) · [CheckInRequest.php](../../backend/app/Http/Requests/Attendance/CheckInRequest.php) · [AttendanceCapture.tsx](../../frontend_v2/features/attendance/presentation/components/AttendanceCapture.tsx) · [AttendanceGeocoder.php](../../backend/app/Services/AttendanceGeocoder.php) · [AttendancePhotoService.php](../../backend/app/Services/AttendancePhotoService.php) · [create_attendances_table.php](../../backend/database/migrations/2026_11_03_100537_create_attendances_table.php) · [AdminAttendancePage.tsx](../../frontend_v2/features/attendance/presentation/AdminAttendancePage.tsx)

Tes terkait [AttendanceTest.php](../../backend/tests/Feature/AttendanceTest.php) · [AttendanceGeocoderTest.php](../../backend/tests/Feature/AttendanceGeocoderTest.php) · [employee-attendance.test.mjs](../../frontend_v2/tests/employee-attendance.test.mjs) · [attendance-monitoring.test.mjs](../../frontend_v2/tests/attendance-monitoring.test.mjs). Dependensi 03, 05, 06, 09, 10, 27.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| ATT-FR-001 | P P I P P | 1 / M | GAP-07 | E saja, unik tanggal, kamera depan live dan GPS per aksi. Akurasi ditampilkan tanpa bukti peringatan rendah. Foto JPEG | Pertahankan histori dan matriks, validasi koordinat tanpa radius. Ikuti STO-FR-003 | Jaga koordinat 7 desimal dan bukti privat |
| ATT-BR-001 | M M P M M | 0 / H | GAP-07 | RecordAttendanceUseCase memasok tanggal sekarang dan checkOut mengunci tanggal itu tanpa syarat laporan | Pilih satu sesi aktif sebelum 04.00 WIB esok, lalu B untuk sesi lama tanpa pulang. Buka form laporan dahulu lalu lanjut checkout | Jangan menebak sesi ganda atau waktu pulang. Uji retry dan batal |

## [MOD-08 · Koreksi absensi](../modules/08-attendance-correction/README.md)

Bukti [CorrectAttendance.php](../../backend/app/UseCases/Attendance/CorrectAttendance.php) · [CorrectionRequest.php](../../backend/app/Http/Requests/Attendance/CorrectionRequest.php) · [CorrectionModal.tsx](../../frontend_v2/features/correction/presentation/CorrectionModal.tsx) · [AttendanceDetailModal.tsx](../../frontend_v2/features/attendance/presentation/components/AttendanceDetailModal.tsx) · [EmployeeAttendancePage.tsx](../../frontend_v2/features/attendance/presentation/EmployeeAttendancePage.tsx) · [create_attendance_corrections.php](../../backend/database/migrations/2026_12_24_000001_create_attendance_corrections.php)

Tes terkait [AttendanceTest.php](../../backend/tests/Feature/AttendanceTest.php) · [attendance-correction.test.mjs](../../frontend_v2/tests/attendance-correction.test.mjs). Dependensi 02, 03, 07, 10.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| COR-FR-001 | M M P M M | 0 / H | GAP-08 | A dan SA dapat menulis, reason nullable. Manual mendukung waktu pulang kosong dan versi | Batasi A, wajibkan alasan, cek masa kerja dan lampiran opsional, dukung pembatalan | Pertahankan durasi efektif dan jangan membuat laporan buatan |
| COR-BR-001 | P M P M M | 1 / H | GAP-08 | Trigger perubahan histori, pasangan attendance_id/version unik dan snapshot evidence. Origin masih muncul pada detail dan riwayat umum | Pertahankan audit permanen, pindahkan indikator ke riwayat khusus dan keluarkan pembatalan dari total | Pertahankan GPS, watermark, jam pengambilan dan histori lama |

## [MOD-09 · Izin dan persetujuan](../modules/09-leave-approval/README.md)

Bukti [ManageLeave.php](../../backend/app/UseCases/ManageLeave.php) · [LeaveRequest.php](../../backend/app/Http/Requests/Leave/LeaveRequest.php) · [LeaveDays.php](../../backend/app/Services/LeaveDays.php) · [LeaveRepository.php](../../backend/app/Repositories/LeaveRepository.php) · [LeaveDialog.tsx](../../frontend_v2/features/leave/presentation/LeaveDialog.tsx) · [create_employee_leaves.php](../../backend/database/migrations/2026_12_23_000001_create_employee_leaves.php)

Tes terkait [AttendanceTest.php](../../backend/tests/Feature/AttendanceTest.php) · [DailyReportTest.php](../../backend/tests/Feature/DailyReportTest.php). Dependensi 02, 06, 07, 10, 20.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| LEV-FR-001 | M M P M M | 1 / H | GAP-09 | Rute A dan SA mencatat dan membatalkan dengan alasan, versi dan lampiran. E hanya membaca | Alur E tiga hari mundur, Pending, keputusan A saja dan entri langsung Approved | Jangan menafsir ulang izin lama sebagai Pending |
| LEV-BR-001 | P P P P P | 1 / H | GAP-09 | Hari efektif, konflik terhadap tanggal izin dan absensi dikunci, checkIn memeriksa izin | Lengkapi penolakan, pembatalan sesuai status, pembebasan laporan dan notifikasi | Hindari dua keputusan serentak atau hilangnya bukti |

## [MOD-10 · Laporan harian](../modules/10-daily-report/README.md)

Bukti [DailyReportUseCase.php](../../backend/app/UseCases/DailyReport/DailyReportUseCase.php) · [ReportForm.tsx](../../frontend_v2/features/daily-report/presentation/components/ReportForm.tsx) · [ReportNoteUseCase.php](../../backend/app/UseCases/DailyReport/ReportNoteUseCase.php) · [StoreDailyReportRequest.php](../../backend/app/Http/Requests/DailyReport/StoreDailyReportRequest.php) · [add_employee_daily_reports.php](../../backend/database/migrations/2026_12_17_000001_add_employee_daily_reports.php)

Tes terkait [DailyReportTest.php](../../backend/tests/Feature/DailyReportTest.php) · [daily-report.test.mjs](../../frontend_v2/tests/daily-report.test.mjs). Dependensi 05–09, 16, 20, 22.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| RPT-FR-001 | P P P P P | 1 / H | GAP-10 | Syarat masuk, judul dan deskripsi, unik karyawan/tanggal, textarea dan draf state. Notes memeriksa pemilik | Editor bersama, rujukan Activity, draf lokal terisolasi dan pembukaan beralasan oleh A | Pertahankan deadline_at_submission dan audit catatan |
| RPT-BR-001 | M M P M M | 1 / H | GAP-10 | can_submit dan can_edit bergantung open, tanpa cek pulang di kondisi itu. checkedStatus menandai libur optional | Pisahkan kirim terlambat dari kunci edit saat tenggat atau pulang dan teruskan alur malam | Periksa tanggal masuk, pergantian akun dan snapshot WIB |

## [MOD-11 · Laporan kinerja](../modules/11-performance-report/README.md)

Bukti [GetCrmAnalytics.php](../../backend/app/UseCases/Crm/GetCrmAnalytics.php) · [AnalyticsRequest.php](../../backend/app/Http/Requests/Target/AnalyticsRequest.php)

Tes terkait [CrmAnalyticsTest.php](../../backend/tests/Feature/CrmAnalyticsTest.php). Dependensi 18, 19.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| PERF-FR-001 | H H - H H | - / L | — | Endpoint productivity terdefinisi, cakupan produk ditunda | Pertahankan backend tanpa skor atau peringkat UI | Jangan menghapus kontrak lama |

## [MOD-22 · Rekap dan ekspor](../modules/22-recap-export/README.md)

Bukti [AttendanceRepository.php](../../backend/app/Repositories/AttendanceRepository.php) · [DailyReportUseCase.php](../../backend/app/UseCases/DailyReport/DailyReportUseCase.php) · [AdminAttendancePage.tsx](../../frontend_v2/features/attendance/presentation/AdminAttendancePage.tsx) · [AdminDailyReportPage.tsx](../../frontend_v2/features/daily-report/presentation/AdminDailyReportPage.tsx)

Tes terkait [AttendanceTest.php](../../backend/tests/Feature/AttendanceTest.php) · [DailyReportTest.php](../../backend/tests/Feature/DailyReportTest.php). Dependensi 03–10, 20, 21, 27.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| RCP-FR-001 | N N P N N | 1 / M | GAP-22 | Daftar sumber terpisah. Tidak ditemukan menu rekap terpadu | Empat jenis laporan, filter maksimal setahun, divisi dan banyak E termasuk arsip | Pertahankan relasi karyawan historis |
| RCP-BR-001 | P N P V P | 1 / H | GAP-22 | Waktu aktual dan koreksi ada, checkout hari sebelumnya belum cocok | Gunakan tanggal masuk, konteks kerja efektif dan libur aktual, hilangkan badge | Jangan isi durasi fiktif |
| RCP-FR-002 | N N - N N | 1 / L | GAP-22 | Generator Excel bisnis tidak ditemukan | Ringkasan, semua dan per E, matriks, sel aman serta durasi lebih dari 24 jam | Jaga teks laporan tanpa HTML mentah |
| RCP-FR-003 | N N - N N | 1 / L | GAP-22 | Generator PDF rekap tidak ditemukan | A4, identitas, periode dan WIB, halaman per E, opsi foto, alamat, GPS dan catatan terpisah | Batasi bukti dan catatan secara bawaan |
| RCP-BR-002 | N N - N N | 1 / M | GAP-22 | Paginasi sumber ada tanpa kontrak ekspor bersama | Pratinjau server, seluruh hasil terfilter, tombol kontekstual dan worker untuk data besar | Sinkronkan filter, status proses, audit, retry dan notifikasi |
| RCP-BR-003 | N N - N N | 1 / L | GAP-22 | Tidak ditemukan legenda ekspor lengkap | H I S C A L B dan — sesuai MOD-22. A hanya setelah periode tutup | Jangan ubah tampilan menunggu hari ini |
| RCP-BR-004 | N N N N N | 1 / M | GAP-031B | Belum ada riwayat pribadi dan unduhan ekspor | Hanya pemohon berizin, file privat 24 jam dan riwayat 30 hari | Validasi ulang hak dan audit unduh |

## [MOD-12 · Kategori pelanggan](../modules/12-customer-category/README.md)

Bukti [ManageCustomers.php](../../backend/app/UseCases/ManageCustomers.php) · [CustomerDialog.tsx](../../frontend_v2/features/customer/presentation/CustomerDialog.tsx) · [create_customer_tables.php](../../backend/database/migrations/2026_12_23_000001_create_customer_tables.php)

Tes terkait [CustomerTest.php](../../backend/tests/Feature/CustomerTest.php). Dependensi 02, 13.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| CAT-FR-001 | M M P M M | 1 / M | GAP-12 | name_key unik, kategori wajib dan audit tersedia. Rute kelola menerima SA | Batasi A, verifikasi warna aksesibel, tab dan jumlah otomatis | Jaga FK kategori |
| CAT-BR-001 | P P P M M | 1 / H | GAP-12 | Kategori arsip ditolak saat pilihan baru, lifecycle mengganti archived_at tanpa alih massal | Wajibkan transfer ke kategori aktif dan pulihkan dengan histori | Kunci pelanggan selama perpindahan |

## [MOD-13 · Pelanggan](../modules/13-customer/README.md)

Bukti [ManageCustomers.php](../../backend/app/UseCases/ManageCustomers.php) · [CustomerRepository.php](../../backend/app/Repositories/CustomerRepository.php) · [CustomerRequest.php](../../backend/app/Http/Requests/CustomerRequest.php) · [CustomerDialog.tsx](../../frontend_v2/features/customer/presentation/CustomerDialog.tsx) · [create_customer_tables.php](../../backend/database/migrations/2026_12_23_000001_create_customer_tables.php)

Tes terkait [CustomerTest.php](../../backend/tests/Feature/CustomerTest.php). Dependensi 02, 03, 12, 14, 16.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| CUS-FR-001 | M P M M M | 2 / H | GAP-13 | Kode PLG- dengan ULID, nama dan kategori wajib, kontak parsial | CUS0001 stabil serta alamat dan tautan opsional | Pertahankan kode lama sebagai referensi transisi |
| CUS-FR-002 | M M M M M | 2 / M | GAP-13 | pic tunggal dan prospect/active/inactive | PIC jamak satu utama, empat status relasi terpisah dari arsip | Petakan status dan PIC tanpa kehilangan kontak |
| CUS-BR-001 | M M P M M | 0 / H | GAP-CRM-01 | created_by mengendalikan akses E dan SA boleh menulis | Pisahkan pembuat dan pemilik, batasi mutasi sesuai pemilik dan A | Backfill pemilik hanya dari bukti |
| CUS-BR-002 | P P P P P | 2 / M | GAP-13 | duplicates memakai name_key atau whatsapp serta konfirmasi | Tambahkan kemiripan, email, telepon dan kota | Hindari penyatuan otomatis |
| CUS-BR-003 | P P I V P | 2 / M | GAP-13 | Arsip dan restore menyimpan rekaman, peringatan target aktif belum terverifikasi | Peringatkan, cegah pilihan baru dan biarkan target lama selesai | Uji akses detail aktivitas dan lampiran |
| CUS-BR-004 | N N N N N | 1 / H | GAP-CRM-01 | Tidak ditemukan transfer pemilik terpisah | Transfer pelanggan oleh A saja, histori tetap dan tautan target independen | Pisahkan hak restorasi dari hak ubah |
| CUS-BR-005 | V N N V V | 1 / H | GAP-031C | Restore mengubah penanda arsip. Reaktivasi setelah transfer belum dapat dinilai tanpa model pemilik | Restore oleh Admin atau pemilik sah aktif berizin, pertahankan pemilik terakhir dan peringatan nonaktif | Jangan kembalikan pemilik lama otomatis |

## [MOD-14 · Target](../modules/14-target/README.md)

Bukti [ManageTargets.php](../../backend/app/UseCases/Target/ManageTargets.php) · [TargetRepository.php](../../backend/app/Repositories/TargetRepository.php) · [StoreTargetRequest.php](../../backend/app/Http/Requests/Target/StoreTargetRequest.php) · [GetTargetProgressUseCase.php](../../backend/app/UseCases/Target/GetTargetProgressUseCase.php) · [TargetDialog.tsx](../../frontend_v2/features/target/presentation/TargetDialog.tsx) · [TargetViews.tsx](../../frontend_v2/features/target/presentation/TargetViews.tsx) · [extend_targets_for_crm.php](../../backend/database/migrations/2026_12_25_000001_extend_targets_for_crm.php)

Tes terkait [TargetManagementTest.php](../../backend/tests/Feature/TargetManagementTest.php) · [target-navigation.test.mjs](../../frontend_v2/tests/target-navigation.test.mjs). Dependensi 03, 13, 15–18.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| TGT-FR-001 | M M M M M | 2 / M | GAP-14 | Nama, tanggal awal hari ini, Normal dan banyak anggota. customer_id tunggal dan row.code terlihat | Pelanggan jamak, pertahankan target pribadi serta sembunyikan kode dari UI | Jaga ID internal dan tautan lama |
| TGT-FR-002 | N N N N N | 2 / M | GAP-14 | Tidak ditemukan nilai capaian mandiri | Sasaran, satuan dan realisasi manual terpisah | Jangan konversi progres tugas menjadi capaian |
| TGT-BR-001 | P P P P P | 1 / H | GAP-14 | E pembuat disertakan dan visible memakai anggota. removed_at menyimpan pencabutan | Pemilik terpisah, peringatan tugas dan akses langsung dicabut | Jaga riwayat penerima |
| TGT-BR-002 | M P I M M | 1 / M | GAP-14 | summary merata-ratakan progres akar termasuk fraksi anak | Hanya akar selesai dibagi akar aktif, kosong 0%, buka ulang bila syarat gugur | Samakan ringkasan, kartu dan analitik |
| TGT-BR-003 | P P I V P | 2 / M | GAP-14 | Arsip dan restore tersedia, edit target arsip ditolak | Konfirmasi target terbuka, verifikasi dapat edit lewat tenggat | Jaga histori tugas dan bukti |
| TGT-BR-004 | N N N N N | 1 / H | GAP-CRM-01 | Izin masih mengikuti pembuat | Transfer oleh A atau pemilik aktif ke anggota aktif, pemilik lama tetap anggota jika aktif | Simpan pembuat dan riwayat |
| TGT-BR-005 | N N N N N | 2 / M | GAP-14 | Tidak ada pengaturan capaian terpisah | A dan pemilik aktif saja, sasaran positif, aktual nonnegatif, angka bisa >100%, audit | Jaga batas visual tanpa memotong nilai |
| TGT-BR-006 | M M P M M | 1 / H | GAP-CRM-01 | Satu pelanggan, izin edit mengikuti pembuat | Anggota aktif menautkan, hanya A atau pemilik melepas. Peringatkan pemilik nonaktif | Jangan transfer otomatis atau hapus tautan historis |
| TGT-BR-007 | P P I V P | 1 / H | GAP-CRM-02 | Guard arsip dan penyaringan jadwal ada, status pending belum eksplisit | Bekukan seluruh turunan dan tangguhkan jadwal terkait | Uji pemulihan tanpa notifikasi ganda |

## [MOD-15 · Tugas dan subtugas](../modules/15-task-subtask/README.md)

Bukti [ManageTasks.php](../../backend/app/UseCases/Target/ManageTasks.php) · [GetTargetProgressUseCase.php](../../backend/app/UseCases/Target/GetTargetProgressUseCase.php) · [TaskRepository.php](../../backend/app/Repositories/TaskRepository.php) · [TaskWorkspace.tsx](../../frontend_v2/features/target/presentation/TaskWorkspace.tsx) · [TaskRows.tsx](../../frontend_v2/features/target/presentation/TaskRows.tsx) · [TaskDialogs.tsx](../../frontend_v2/features/target/presentation/TaskDialogs.tsx) · [useTasks.ts](../../frontend_v2/features/target/presentation/hooks/useTasks.ts) · [movement.ts](../../frontend_v2/features/target/data/movement.ts) · [create_crm_tasks.php](../../backend/database/migrations/2026_12_26_000001_create_crm_tasks.php)

Tes terkait [TaskWorkflowTest.php](../../backend/tests/Feature/TaskWorkflowTest.php) · [task-drag.test.mjs](../../frontend_v2/tests/task-drag.test.mjs) · [task-movements.test.mjs](../../frontend_v2/tests/task-movements.test.mjs) · [task-workspace.test.mjs](../../frontend_v2/tests/task-workspace.test.mjs). Dependensi 03, 13, 14, 16, 20.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| TSK-FR-001 | M M P M M | 0 / M | GAP-15 | Dua tingkat, label dan penerima ada. authorize membolehkan SA, penerima move belum tentu update. Kode terlihat pada judul Sheet | Selaraskan hak, pelanggan dari target, editor bersama dan sembunyikan kode | Pertahankan quick create, urutan anak dan identitas |
| TSK-FR-002 | P P P P P | 2 / M | GAP-15 | Status dan prioritas memakai select. Tombol Aktivitas seluler menggulir ke bagian lain, belum berupa tab. Tidak ditemukan pengingat terjadwal | Pertahankan nilai, pemilih responsif dan pengingat terarah | Jaga Board dan List satu state |
| TSK-BR-001 | M M P M M | 1 / M | GAP-15 | Induk memerlukan bukti tanpa sakelar. Anak dapat menyumbang bukti. reconcile mengevaluasi anak | Sakelar bawaan aktif, pertahankan penyelesaian otomatis dan cegah induk selesai prematur | Tugas lama jangan kehilangan bukti |
| TSK-BR-002 | M M M M M | 1 / H | GAP-CRM-02 | complete_task atomik dan batal tidak memindah. Penghapusan dapat membuka tugas kembali | Tolak penghapusan bukti sah terakhir secara transaksional | Uji dua penghapusan serentak |
| TSK-BR-003 | P P I P P | 1 / H | GAP-15 | Soft delete dan restore ada beserta rekonsiliasi. Rumus target masih memakai fraksi anak | Hitung ulang hanya akar aktif dan jaga bukti | Verifikasi relasi setelah restore dan izin pembuat |
| TSK-BR-004 | P I P P M | 1 / H | GAP-CRM-02 | reconcile membuka induk tidak layak dan menghitung ulang, tetapi persentase masih parsial | Pertahankan revision dan rollback, perbaiki hanya formula akar | Uji revisi stale saat drag berulang |

## [MOD-16 · Aktivitas](../modules/16-activity/README.md)

Bukti [ActivityRequest.php](../../backend/app/Http/Requests/Activity/ActivityRequest.php) · [ManageActivity.php](../../backend/app/UseCases/Activity/ManageActivity.php) · [ActivityRepository.php](../../backend/app/Repositories/ActivityRepository.php) · [ActivityForm.tsx](../../frontend_v2/features/activity/presentation/ActivityForm.tsx) · [ActivityTimeline.tsx](../../frontend_v2/features/activity/presentation/ActivityTimeline.tsx) · [extend_crm_activities.php](../../backend/database/migrations/2026_12_27_000001_extend_crm_activities.php)

Tes terkait [TaskWorkflowTest.php](../../backend/tests/Feature/TaskWorkflowTest.php) · [activity-timeline.test.mjs](../../frontend_v2/tests/activity-timeline.test.mjs). Dependensi 10, 13–15, 17.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| ACT-FR-001 | M M M M M | 2 / M | GAP-16 | Judul wajib, sembilan jenis lama, tanggal dan waktu WIB | Sepuluh jenis tanpa judul, editor dan larangan waktu mendatang | Petakan jenis lama dan pertahankan waktu kejadian |
| ACT-FR-002 | P P I P P | 2 / M | GAP-16 | Lima lampiran JPEG PNG WebP PDF 5 MiB, hasil dan tanggal lanjutan ada | Lengkapi kamera, pratinjau, GPS sukarela dan opsi bertahap | Jangan publikasikan path atau hapus objek saat gagal |
| ACT-BR-001 | P P P P P | 2 / M | GAP-16 | Satu sumber dengan filter konteks, task dan customer, eager load relasi | Rujuk dari laporan tanpa menyalin, verifikasi urutan dan lokasi | Cek relasi legacy assignment dan izin lintas lini masa |
| ACT-BR-002 | M M P M M | 0 / H | GAP-CRM-02 | Disk lokal dan audit ada. Cek penulis khusus E dan hapus memicu reconcile | Larang edit karya E oleh A, wajibkan alasan hapus dan lindungi bukti terakhir | Pertahankan file dan nilai audit sebelum perubahan |
| ACT-BR-003 | I P I V V | 1 / H | GAP-CRM-02 | ManageActivity menolak target archived_at, lampiran diubah di jalur yang sama. Pemeriksaan jalur tugas lama masih diperlukan | Uji akses jalur lama, pemulihan dan ketersediaan bukti tanpa duplikasi | Jaga relasi saat arsip eksternal |

## [MOD-17 · Tindak lanjut](../modules/17-follow-up/README.md)

Bukti [ActivityRequest.php](../../backend/app/Http/Requests/Activity/ActivityRequest.php) · [ActivityForm.tsx](../../frontend_v2/features/activity/presentation/ActivityForm.tsx) · [CrmAnalyticsRepository.php](../../backend/app/Repositories/CrmAnalyticsRepository.php) · [GetCrmAnalytics.php](../../backend/app/UseCases/Crm/GetCrmAnalytics.php)

Tes terkait [CrmAnalyticsTest.php](../../backend/tests/Feature/CrmAnalyticsTest.php) · [activity-timeline.test.mjs](../../frontend_v2/tests/activity-timeline.test.mjs). Dependensi 03, 13–16, 18, 20.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| FLW-FR-001 | P P P P P | 2 / M | GAP-17 | Tanggal dan catatan opsional tanpa kewajiban pasangan atau penanggung jawab eksplisit | Satu jadwal dengan deskripsi dan tanggal, waktu opsional serta histori alih | Jangan asumsikan semua catatan lama masih aktif |
| FLW-FR-002 | N N N N N | 2 / M | GAP-20 | Query upcoming bukan pengiriman | H-1, hari jadwal, lewat dan alih sekali | Hentikan duplikat saat selesai |
| FLW-BR-001 | M P N M M | 2 / M | GAP-17 | Tanggal terisi dibaca sebagai pending tanpa status terminal | Status eksplisit, overdue terhitung dan peringatan nonaktif | Petakan jadwal lama berdasarkan bukti |
| FLW-BR-002 | N N N N N | 2 / M | GAP-17 | Tidak ada operasi menutup jadwal lewat aktivitas hasil | Wajibkan sumber aktivitas baru dengan relasi hasil | Transaksi gagal tidak boleh menutup jadwal |
| FLW-BR-003 | P N P V P | 2 / M | GAP-CRM-02 | Query jadwal menyaring konteks arsip | Tangguhkan dan pulihkan jadwal layak, jaga pelanggan independen | Jangan memutar ulang pengingat lama |

## [MOD-18 · Analitik operasional CRM](../modules/18-crm-analytics/README.md)

Bukti [AnalyticsController.php](../../backend/app/Http/Controllers/API/Target/AnalyticsController.php) · [AnalyticsFilter.php](../../backend/app/UseCases/Crm/AnalyticsFilter.php) · [AnalyticsRequest.php](../../backend/app/Http/Requests/Target/AnalyticsRequest.php) · [GetCrmAnalytics.php](../../backend/app/UseCases/Crm/GetCrmAnalytics.php) · [CrmAnalyticsRepository.php](../../backend/app/Repositories/CrmAnalyticsRepository.php)

Tes terkait [CrmAnalyticsTest.php](../../backend/tests/Feature/CrmAnalyticsTest.php). Dependensi 02, 13–17, 19.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| ANA-FR-001 | P N P N P | 2 / M | GAP-18 | overview menyediakan tugas, aktivitas dan pelanggan aktif khusus pengelola. Tidak ditemukan integrasi CRM dasbor | Tambahkan jadwal hari ini, grafik dan total sesuai cakupan | Bedakan kategori pelanggan dari status |
| ANA-FR-002 | P N P N P | 2 / M | GAP-18 | records berpaginasi, target diurutkan ID dan aktivitas terbaru tersedia | Lima prioritas dan aktivitas berizin, capaian terpisah | Jangan gunakan productivity sebagai peringkat |
| ANA-BR-001 | P N - I P | 2 / L | GAP-18 | Bulan ini WIB bawaan dan upcoming independen, last_7_days bukan minggu kalender | Tambahkan minggu ini dan filter historis UI | Pertahankan kontrak lama |
| ANA-BR-002 | I - I I I | 2 / L | — | AnalyticsFilter membatasi E, tugas utama memakai whereHas penerima tanpa pelipatan, O tidak masuk rute | Pertahankan cakupan sebelum agregasi, hitung perusahaan sekali | Uji ulang jika pelanggan jamak |
| ANA-BR-003 | P N P N P | 2 / M | GAP-18 | Penyaringan arsip tersedia tanpa capaian dan pemilik eksplisit | Selaraskan perhatian dan penangguhan MOD-17 | Jangan hidangkan angka pengganti |

## [MOD-19 · Dasbor](../modules/19-dashboard/README.md)

Bukti [ManagementSummary.tsx](../../frontend_v2/features/dashboard/presentation/components/ManagementSummary.tsx) · [AttendanceSnapshot.tsx](../../frontend_v2/features/dashboard/presentation/components/AttendanceSnapshot.tsx) · [AttendanceChart.tsx](../../frontend_v2/features/dashboard/presentation/components/AttendanceChart.tsx) · [MonitoringPage.tsx](../../frontend_v2/features/monitoring/presentation/MonitoringPage.tsx) · [navigation.ts](../../frontend_v2/lib/navigation.ts)

Tes terkait [dashboard-attendance.test.mjs](../../frontend_v2/tests/dashboard-attendance.test.mjs) · [DailyReportTest.php](../../backend/tests/Feature/DailyReportTest.php). Dependensi 07–10, 15, 17, 18, 21, 24–27, agenda.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| DSH-FR-001 | P P P P P | 2 / M | GAP-19 | A dan SA berbagi monitoring dan grafik absensi serta laporan | Dua tab, tren laporan, izin, lima agenda dan aksi cepat A | Jangan perluas hak SA pada koreksi |
| DSH-FR-002 | P N P N P | 2 / M | GAP-18 | API 5.6A tanpa konsumen analitik pada fitur dasbor yang diperiksa | Tab CRM memakai kontrak yang cocok, perhatian dan target | Pertahankan cakupan E dan pemisahan O |
| DSH-FR-003 | P P P P P | 2 / M | GAP-19 | E memakai snapshot hari ini, kalender dan laporan | Lengkapi aksi aktual, jam dan durasi, tugas relevan, drawer Buka Target serta tindak lanjut | Gunakan dialog pribadi yang sama |
| DSH-BR-001 | P P - P P | 2 / L | GAP-19 | Navigasi per peran, query per panel, hari berubah dan polling teknis | Pertahankan filter independen dan sambungkan sinyal privat | Jangan invalidasi seluruh halaman |
| DSH-BR-002 | M M P M M | 0 / H | GAP-07 | Tindakan pulang masih bergantung jalur absensi tanggal kini | Verifikasi laporan dahulu, libur dan batas lintas malam | Laporan tetap ada jika batal |

## [MOD-20 · Notifikasi](../modules/20-notifications/README.md)

Bukti [topbar.tsx](../../frontend_v2/components/layout/topbar.tsx) · [console.php](../../backend/routes/console.php) · [navigation.ts](../../frontend_v2/lib/navigation.ts)

Tes terkait [profile-runtime.test.mjs](../../frontend_v2/tests/profile-runtime.test.mjs). Dependensi 01, 05–10, 14–17, 19, 22–27.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| NTF-FR-001 | N N N N N | 2 / M | GAP-20 | Toast logout tanpa kontrak kotak masuk | Lonceng 99+, pratinjau, halaman, filter, baca dan hapus pribadi | Cegah akses lintas akun |
| NTF-FR-002 | N P N N N | 2 / M | GAP-20 | Sonner tersedia, penjadwalan bisnis tidak ditemukan | Pakai matriks penerima, retensi 90 hari dan Push opsional | Pisahkan toast dari pesan permanen |
| NTF-BR-001 | N N N N N | 2 / M | GAP-20 | Scheduler teknis belum menerapkan deduplikasi bisnis | Cek kewajiban, izin, arsip dan status sebelum pengiriman | Jangan ulang pengingat lama setelah restore |
| NTF-BR-002 | N N N N N | 2 / M | GAP-RT-01 | Tidak ada alur deep link notifikasi atau langganan perangkat yang ditemukan | Otorisasi ulang tujuan, cegah isi privat di layar terkunci | Uji pencabutan sesi dan akun berganti |

## [MOD-21 · Audit Trail](../modules/21-audit-trail/README.md)

Bukti [AuditRequest.php](../../backend/app/Http/Requests/AuditRequest.php) · [AuditRepository.php](../../backend/app/Repositories/AuditRepository.php) · [ListAudit.php](../../backend/app/UseCases/Audit/ListAudit.php) · [ActivityLogService.php](../../backend/app/Services/ActivityLogService.php) · [AuditTrail.tsx](../../frontend_v2/features/audit/presentation/AuditTrail.tsx)

Tes terkait [AccountTest.php](../../backend/tests/Feature/AccountTest.php) · [MonitoringTest.php](../../backend/tests/Feature/MonitoringTest.php). Dependensi 01–02, 20, 23–27.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| AUD-BR-001 | P I P P P | 1 / H | GAP-21 | Rute dan UI O saja, tidak ada mutasi audit di rute. Retensi dua tahun belum terbukti | Pertahankan hanya baca, pastikan retensi otomatis | Pisahkan dari log teknis dan catatan koreksi |
| AUD-FR-001 | P P P P P | 1 / M | GAP-21 | ListAudit memetakan login, gagal, logout dan mutasi terpilih | Petakan operasi sensitif dan unduh yang belum ada | Hindari event ganda saat retry |
| AUD-BR-002 | P V V V P | 1 / H | GAP-21 | Ringkasan membatasi field tetapi record menerima properties dari pemanggil | Validasi sanitasi di seluruh penulis dan kurangi noise | Jangan menyalin isi sensitif lama |
| AUD-FR-002 | M M P M M | 0 / H | GAP-031A | Log menyimpan user_id, IP dan user agent. Daftar memakai identitas sekarang | Snapshot, hasil dan ID permintaan aman | Jangan isi snapshot lama dengan data kini |
| AUD-FR-003 | P P P P P | 2 / M | GAP-21 | Search, date, action, module, 15 per halaman. Belum ada ekspor pusat | Tambah filter pelaku, detail, ekspor tersanitasi dan indikator manual | Jaga struktur items dan hak O |
| AUD-BR-003 | M M M M M | 0 / H | GAP-031A | Join users menampilkan nama dan peran terkini | Pisahkan identitas saat kejadian dari status sekarang | Izinkan snapshot tidak tersedia untuk sejarah |

## [MOD-23 · Profil dan preferensi](../modules/23-profile-preferences/README.md)

Bukti [topbar.tsx](../../frontend_v2/components/layout/topbar.tsx) · [avatar.ts](../../frontend_v2/features/employee/data/avatar.ts) · [auth.ts](../../frontend_v2/lib/auth.ts) · [IdentityMode.php](../../backend/app/Services/IdentityMode.php) · [ChangePassword.php](../../backend/app/Http/Controllers/API/Auth/ChangePassword.php) · [ApplicationSessions.php](../../backend/app/Services/ApplicationSessions.php) · [UpdateEmployeeRequest.php](../../backend/app/Http/Requests/Employee/UpdateEmployeeRequest.php)

Tes terkait [GoogleTest.php](../../backend/tests/Feature/GoogleTest.php) · [AccountTest.php](../../backend/tests/Feature/AccountTest.php) · [employee-avatar.test.mjs](../../frontend_v2/tests/employee-avatar.test.mjs) · [profile-runtime.test.mjs](../../frontend_v2/tests/profile-runtime.test.mjs). Dependensi 01–03, 20–21, 24.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| PRF-BR-001 | P N P P P | 1 / M | GAP-23 | Edit resmi melalui jalur kelola E, belum ditemukan edit telepon mandiri | Pisahkan profil sendiri dari pengelolaan identitas, lindungi SA | Jaga nama resmi dan email |
| PRF-FR-001 | P P P P P | 2 / M | GAP-23 | Avatar manual E dan helper avatar tersedia. Callback sesi tidak memuat foto Google | Profil Saya dan hapus mandiri, verifikasi fallback inisial serta login ulang | Jaga avatar lintas peran |
| PRF-BR-002 | P P P P P | 2 / M | GAP-23 | Validasi gambar 2048 dan pembersihan avatar lama tersedia | Crop 1:1, zoom, 512, cek kegagalan dan cache URL | Jangan hapus file masih dipakai |
| PRF-FR-002 | M M P M M | 1 / H | GAP-23 | POST password khusus SA, verifikasi sandi kini dan confirmed. revoke mencabut semua | Terapkan kelayakan akun dan pertahankan sesi terverifikasi bila sesuai, login terakhir privat | O tetap Google saja |
| PRF-FR-003 | P N P P P | 1 / H | GAP-23 | Token sesi per perangkat ada tanpa UI daftar dan cabut selektif | Perangkat aktif, cabut satu atau lainnya, AlertDialog logout | Jaga sesi yang tidak dipilih |
| PRF-FR-004 | N N N N N | 2 / M | GAP-RT-01 | Tidak ditemukan aktivasi Push, Service Worker bisnis atau instalasi PWA | Persetujuan per perangkat dan web tetap berfungsi, cache statis saja | Tanpa respons bisnis offline |
| PRF-BR-003 | M P P M M | 0 / H | GAP-031A | logout menghapus token kini, revoke semua saat identitas dan reset. Perubahan sandi juga revoke semua | Bedakan alasan, cabut lintas kanal dan validasi ulang perangkat offline | Jangan biarkan JWT lama melewati resolve |

## [MOD-24 · Application Usage](../modules/24-application-usage/README.md)

Bukti [MonitoringController.php](../../backend/app/Http/Controllers/API/MonitoringController.php) · [MonitoringRepository.php](../../backend/app/Repositories/MonitoringRepository.php) · [Metrics.php](../../backend/app/Services/Monitoring/Metrics.php) · [usePageView.ts](../../frontend_v2/features/monitoring/usePageView.ts) · [Panels.tsx](../../frontend_v2/features/monitoring/presentation/Panels.tsx) · [create_monitoring_tables.php](../../backend/database/migrations/2026_12_21_000001_create_monitoring_tables.php)

Tes terkait [MonitoringTest.php](../../backend/tests/Feature/MonitoringTest.php). Dependensi 01, 19–21, 23, 25.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| USG-FR-001 | P P P P P | 3 / M | GAP-24 | visitor unik, sesi dan views tersedia tanpa durasi aktif atau standalone unik | Lengkapi ringkasan, jangan samakan PWA dengan instalasi | Jaga definisi visitor dan retensi |
| USG-FR-002 | P P P P P | 3 / L | GAP-24 | Rentang monitoring ada, kelengkapan seluruh preset dan peran belum terbukti | Tujuh hari awal dan validasi rentang serta peran | Jaga bucket WIB |
| USG-BR-001 | M M P M M | 2 / M | GAP-24 | last_seen 300 detik tanpa status koneksi tiap perangkat | Online, idle, offline dan tenggang disconnect dari perangkat teraktif | Tidak memengaruhi absensi |
| USG-FR-003 | P N P N P | 3 / H | GAP-24 | view mengirim kunjungan, agregat per jam menyimpan visitor berpseudonim, bukan nama modul aktif | Informasi sesi terbatas, tanpa konten bisnis atau lokasi IP | Minimalkan histori sesi dan cegah pemantauan individu |
| USG-BR-002 | N N P N N | 1 / H | GAP-031A | Tidak ada aksi O terpilih di rute | Pilih satu sesi, konfirmasi, alasan dan audit. Lindungi SA | Jangan gunakan revoke seluruh akun |

## [MOD-25 · Error Logs dan System Health](../modules/25-error-logs-system-health/README.md)

Bukti [Health.php](../../backend/app/Services/Monitoring/Health.php) · [MonitoringRepository.php](../../backend/app/Repositories/MonitoringRepository.php) · [MonitorSchedule.php](../../backend/app/Services/Monitoring/MonitorSchedule.php) · [Metrics.php](../../backend/app/Services/Monitoring/Metrics.php) · [MonitoringPage.tsx](../../frontend_v2/features/monitoring/presentation/MonitoringPage.tsx) · [useMonitoring.ts](../../frontend_v2/features/monitoring/presentation/useMonitoring.ts)

Tes terkait [MonitoringTest.php](../../backend/tests/Feature/MonitoringTest.php). Dependensi 19–21, 24, 26–27.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| OPS-FR-001 | P P P P P | 2 / M | GAP-25 | Agregat HTTP dan anomali, belum mencakup seluruh sumber | Klasifikasi severity dan hindari validasi biasa | Pisahkan 4xx dari gangguan teknis |
| OPS-BR-001 | V V V V V | 1 / H | GAP-25 | Pseudonim metrik ada, sanitasi seluruh sumber log belum terbukti | Tinjau sebelum penyimpanan dan hanya beri kode referensi ke pengguna biasa | Jangan menyalin request atau trace mentah |
| OPS-FR-002 | P N P N P | 2 / M | GAP-25 | Jumlah galat per rute tanpa bukti fingerprint grup | Grup, pencarian ID, jumlah terdampak dan Sheet aman | Pisahkan kejadian dari status |
| OPS-BR-002 | N N N N N | 2 / M | GAP-25 | Tidak ditemukan penanganan per grup | Status, catatan dan buka ulang tanpa edit kejadian | Audit transisi, jaga retensi berbeda |
| OPS-FR-003 | P P P P P | 2 / M | GAP-25 | Probe Laravel, database, cache, heartbeat dan storage privat tersedia | Kolektor CPU RAM disk PID dan layanan terbatas dengan Unknown | Tanpa socket Docker, ukur kapasitas |
| OPS-FR-004 | N N P N N | 2 / M | GAP-25 | Tabel jobs bukan UI monitoring | Metrik queue dan retry tunggal idempoten | Lindungi pekerjaan non-replayable |
| OPS-FR-005 | P P P P P | 2 / M | GAP-25 | Heartbeat dan anomali ada tanpa rincian setiap pekerjaan dan kanal | Jadwal, hasil, eksekusi terlewat serta koneksi tanpa payload | Cache hasil bersama |
| OPS-FR-006 | N N N N N | 1 / H | GAP-25 | Tidak ada kontrol maintenance manual lewat dashboard | Banner, aktivasi manual, akses darurat dan audit | Jangan putus absensi dan laporan berjalan |

## [MOD-26 · Backup & Recovery](../modules/26-backup-recovery/README.md)

Bukti [console.php](../../backend/routes/console.php) · [queue.php](../../backend/config/queue.php) · [create_jobs_table.php](../../backend/database/migrations/0001_01_01_000002_create_jobs_table.php)

Tes terkait [MonitoringTest.php](../../backend/tests/Feature/MonitoringTest.php). Dependensi 20, 21, 23, 25, 27.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| BKP-FR-001 | N N - N N | 2 / H | GAP-26 | Petunjuk manual dan volume saja. Status untuk manajemen backup terintegrasi | Tujuan lokal dan Drive, empat jenis terkontrol | Pisahkan rahasia dan akses provider |
| BKP-BR-001 | V - V V V | 0 / H | GAP-26 | Kebijakan enkripsi disebut dalam deployment, proses aktual tidak dapat diperiksa | Verifikasi enkripsi, pengecualian staging dan tanpa rekursi | Kunci independen dan arsip terlindungi |
| BKP-FR-002 | N N N N N | 1 / H | GAP-26 | Tidak ada jadwal backup pada console | Database enam jam, snapshot file harian, pra-rilis dan retensi terlindungi | Hindari tabrakan worker berat |
| BKP-BR-002 | N N N N N | 1 / H | GAP-26 | Tidak ditemukan UI unduhan terkontrol | Autentikasi ulang O, tautan pendek, audit dan status Partial | Jangan berikan kunci ke pengunduh |
| BKP-FR-003 | V - V V V | 0 / H | GAP-26 | Belum ada bukti tiga tingkat verifikasi | Integritas tiap backup, dekripsi mingguan dan simulasi isolasi bulanan | Jangan lepaskan migrasi berisiko tanpa bukti pulih |
| BKP-FR-004 | N N N N N | 1 / H | GAP-26 | Belum ada operasi pemulihan berkas per ID atau periode | Otorisasi alasan, verifikasi dan audit. Database lewat terminal terkendali | Jangan hidupkan sesi lama atau kirim notifikasi nyata |

## [MOD-27 · Storage Management](../modules/27-storage-management/README.md)

Bukti [AttendancePhotoService.php](../../backend/app/Services/AttendancePhotoService.php) · [Attendance.php](../../backend/app/Models/Attendance.php) · [UpdateEmployeeUseCase.php](../../backend/app/UseCases/Employee/UpdateEmployeeUseCase.php) · [ManageActivity.php](../../backend/app/UseCases/Activity/ManageActivity.php) · [Health.php](../../backend/app/Services/Monitoring/Health.php)

Tes terkait [AttendanceTest.php](../../backend/tests/Feature/AttendanceTest.php) · [TaskWorkflowTest.php](../../backend/tests/Feature/TaskWorkflowTest.php). Dependensi 07–09, 14–16, 20–26.

| ID | B F D X Σ | P / risiko | Gap | Saat audit | Target dan tindakan | Kompatibilitas produksi |
|---|---|---|---|---|---|---|
| STO-FR-001 | P N N N P | 2 / M | GAP-27 | Hanya probe storage privat pada health | Pisahkan kapasitas VPS, pemakaian Alego dan pertumbuhan | Jangan tampilkan aplikasi lain |
| STO-FR-002 | N N N N N | 3 / M | GAP-27 | Tidak ada inventaris metadata terpadu | Kategori dan filter periode, referensi E berizin | Tanpa file explorer |
| STO-BR-001 | N N N N N | 1 / H | GAP-27 | Indikator keberadaan foto tidak membedakan keadaan arsip | Bedakan Missing, Corrupted dan Archived, cek integritas | Jaga transaksi saat berkas hilang |
| STO-FR-003 | M P - M M | 1 / H | GAP-27 | JPEG 90 privat, pembacaan webp diizinkan, ukuran hasil belum diuji | WebP baru maksimal 1280, mutu awal 75–80%, watermark dan EXIF | Pertahankan jalur JPEG lama dan GPS terpisah |
| STO-BR-002 | N N N N N | 1 / H | GAP-27 | Tidak ditemukan workflow arsip dan dry-run | Tiga bulan aktif, arsip eksternal dua tahun usulan, verifikasi sebelum lepas lokal | Pisahkan backup, karantina orphan tujuh hari, jaga bukti CRM |
| STO-FR-004 | N N N N N | 1 / H | GAP-27 | Detail foto privat belum menyediakan permintaan pulih | A atau SA meminta, O proses metadata, pemohon dapat akses privat tujuh hari awal | Tolak pelepasan lokal tanpa arsip valid |

## Delta IMP-01A

AUTH-FR-001 · GAP-01 · [Bukti backend dan pengujian](../PROGRESS.md#imp-01a-identity). A baru tanpa Employee, O tetap teknis, E bersama profil dan SA tetap lewat bootstrap. Email ambigu ditolak. Tidak perlu DDL. Kolom audit awal dipertahankan. Formulir A/O, sandi opsional E dan pemulihan belum selesai.

## Delta IMP-01B

AUTH-BR-001 · GAP-01 · [Bukti lokal](../PROGRESS.md#imp-01b-lifecycle). Indeks unik dan trigger users melindungi SA setelah bootstrap. IdentityMode menolak token akun nonaktif termasuk mode lama. Pencabutan lewat pembaruan profil teruji pada dua sesi. Validasi lintas kanal masih milik 02B.

## Delta IMP-02A

[Validasi lokal](../PROGRESS.md#imp-02a-final) · RBAC-FR-001 menyelaraskan navigasi pengaturan, aksi, BFF dan Laravel untuk jalur yang tersedia. RBAC-BR-001 membatasi audit ke Operator, memeriksa berkas privat per objek dan menolak penerima administratif atau arsip. Bukti ini melengkapi audit awal. Pengelolaan Operator, transfer kepemilikan dan penghapusan dengan alasan tetap pada kartu masing-masing.

## Delta IMP-03A

[Hasil lokal](../PROGRESS.md#imp-03a-a) melengkapi baseline MOD-21. AUD-FR-002 menyimpan snapshot, hasil dan korelasi. AUD-BR-002 membatasi properti saat tulis dan baca, memisahkan gagal login serta melewati reorder tanpa perubahan status. AUD-BR-003 memakai snapshot independen untuk daftar, detail dan pencarian. Migrasi manual tertunda.

## Delta IMP-02B

[PRF-BR-003](../PROGRESS.md#imp-02b) · Logout satu sesi, pencabutan perangkat milik sendiri, ganti sandi dengan sesi kini terverifikasi, deaktivasi dan audit idempoten teruji lokal. Ketiadaan grant Sanctum menjadi status dicabut. BFF memeriksa SID, UI menutup cache akun saat offline. Verifikasi lintas kanal tertunda.

## Delta IMP-03B

[Validasi lokal](../PROGRESS.md#imp-03b) melengkapi baseline. EMP-BR-001 menjaga profil, divisi, penugasan dan aktivitas. Arsip tetap dapat berjalan dengan tugas aktif. COR-FR-001 dan COR-BR-001 mendapat perlindungan referensi transaksi, bukti dan aktor. Perubahan aturan alasan, masa kerja dan versi tetap pada kartu pemilik.

## Delta IMP-04A · UI-HF-01

[Fallback fokus](../PROGRESS.md#imp-04a) teruji pada Chrome desktop dan emulasi sentuh. [Inventaris](UI_MIGRATION_AUDIT.md#inventaris-imp-04a) memisahkan komponen dan halaman. GAP-UI-01 menunggu reproduksi dan penerimaan Safari.

## IMP-04A.1 · UI-HF-01

[IMP-04A selesai lokal](../PROGRESS.md#imp-04a1) setelah regresi fokus drawer dan Sheet di empat konfigurasi. GAP-UI-01 menyisakan QA rilis Safari fisik.
