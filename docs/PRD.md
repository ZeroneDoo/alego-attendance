# Alego — PRD

Version 1.0.0 | 14 Desember 2026 | Draft for Review

## 1. Product overview
Alego adalah Employee Attendance & Work Management System berbasis web untuk memusatkan kehadiran, laporan harian dan pencapaian pekerjaan bersama. Bukan HRIS lengkap atau CRM penjualan.

## 2. Background, goals dan pengguna
Masalah: absensi dan bukti kehadiran tersebar, aktivitas harian sulit dimonitor, kontribusi target tidak transparan, rekap manual. Tujuan: data terpusat, monitoring operasional, pengurangan rekap manual dan kontrol akses.

| Role | Tanggung jawab |
|---|---|
| Super Admin | Monitoring keseluruhan, data master, target, reporting, pengaturan, audit |
| Admin | Operasional, data master, monitoring, target dan reporting |
| Employee | Absensi, laporan pribadi, target yang ditugaskan dan kontribusi sendiri |

Employee wajib memiliki Division; Admin dan Super Admin tidak memiliki Division. Profil administratif yang sudah ada dipertahankan untuk kompatibilitas.

### Success metrics (Proposed)
Adopsi absensi ≥95%; penyelesaian laporan ≥90%; duplikasi dan akses tidak sah 0; akurasi progres 100%; export berhasil ≥99%; availability ≥99% per bulan; API P95 ≤1 detik pada beban normal. Baseline dan beban uji TBD.

## 3. Scope MVP
Authentication & Authorization; Employee Management; Division Management; Work Schedule; Attendance; Daily Report; Collective Target & Activity; Dashboard & Reporting (Excel dan PDF). Pendukung: profil, audit, storage, responsive web.

Out of scope: payroll, recruitment, leave kompleks, appraisal, biometrik, face recognition, geofencing, shift, jadwal individual/divisi, label kedisiplinan, approval, customer management, sales pipeline, individual target, event planning, native app. Marketing Post Analysis diusulkan ditunda.

## 4. Permission (Proposed detail)
| Fitur | Super Admin | Admin | Employee |
|---|---|---|---|
| Dashboard | Global | Operasional | Pribadi |
| Employee/Division | Kelola | Kelola terbatas | Profil/divisi sendiri |
| Attendance | Monitor | Monitor | Check-in/out dan riwayat sendiri |
| Daily Report | Monitor | Monitor | Buat/edit/baca sendiri |
| Target | Kelola | Kelola | Target ditugaskan |
| Activity | Monitor | Monitor | Buat/edit/hapus sendiri (edit/hapus proposed) |
| Reporting/export | Ya | Ya | Tidak |
| Settings/audit | Ya | Tidak | Tidak |

Backend wajib memeriksa role, ownership dan status aktif; Admin tidak dapat menaikkan role sendiri. Detail penghapusan dan pengelolaan akun administratif TBD.

## 5. Functional requirements & acceptance criteria
Setiap baris menyatakan kebutuhan dan kriteria penerimaan; aturan tambahan yang belum disetujui ditandai Proposed.

| ID | Requirement / user story | Acceptance criteria |
|---|---|---|
| FR-AUTH-001–004 | Pengguna login, logout dan mengakses menu sesuai role | Credential valid membuat session; invalid/nonaktif ditolak; logout mengakhiri session dan revoke token; 401/403 sesuai kondisi; token tidak terekspos client |
| FR-EMP-001 | Admin mencari Employee | Search nama/email/kode, filter divisi/aktif, pagination tanpa duplikasi; tanpa data sensitif |
| FR-EMP-002 | Admin membuat Employee | Email unik, kode otomatis unik, role/divisi valid, user dan profil atomik; rollback jika gagal |
| FR-EMP-003–004 | Detail dan update Employee | Ownership/permission, validasi email, avatar, role/divisi dan audit |
| FR-EMP-005 | Deactivate (Proposed) | Akun tidak dapat mengakses API atau assignment baru; histori tetap tersedia |
| FR-DIV-001–003 | List/create/update Division | Search/pagination; nama wajib unik; deskripsi opsional; status aktif dan audit |
| FR-DIV-004 | Deactivate Division (Proposed) | Tidak dapat dipilih untuk assignment baru; histori tetap tersedia |
| FR-SCH-001–002 | Jadwal global configurable | Satu jadwal efektif; default 09:00–16:00; timezone Asia/Jakarta (Proposed); Super Admin mengubah tanpa deployment; start sebelum end; audit |
| FR-ATT-001 | Employee Check-in | Selfie dan GPS wajib; server menentukan tanggal/waktu/identitas; satu per hari termasuk concurrent request; lokasi dan jam bebas |
| FR-ATT-002 | Employee Check-out | Wajib Check-in dahulu; satu per hari; waktu tidak mendahului Check-in; foto dan GPS terpisah |
| FR-ATT-003 | Watermark | Nama, tanggal, waktu server, lokasi tertanam permanen pada gambar |
| FR-ATT-004 | Kamera/GPS | Izin, preview, retry dan pesan gagal; koordinat valid; accuracy opsional |
| FR-ATT-005 | Kalender pribadi | Bulan/tahun, detail tanggal, hanya data sendiri; indikator hadir/belum checkout/tidak hadir bukan kedisiplinan; hari mendatang bukan absent; hari kerja TBD |
| FR-ATT-006 | Monitoring | Admin melihat sudah/belum check-in/out, filter tanggal/divisi, foto dan lokasi |
| FR-ATT-007 | Durasi | Selisih checkout dan check-in, tidak negatif; tanpa checkout belum final; bukan waktu produktif |
| FR-DR-001 | Buat Daily Report | Satu laporan per karyawan per tanggal WIB setelah check-in hari yang sama, sebelum end_time. Judul dan deskripsi wajib. Tanpa lampiran. |
| FR-DR-002–003 | Edit dan ketersediaan | Hanya laporan sendiri hari ini sebelum deadline. Waktu server menjadi acuan. |
| FR-DR-004–005 | Riwayat dan monitoring | Employee melihat sendiri; Admin filter tanggal/employee/divisi; tampilkan sudah/belum melapor tanpa record kosong |
| FR-DR-006 | Hak akses | Tidak ada hapus laporan. Admin dan Super Admin hanya membaca laporan. |
| FR-DR-007 | Umpan balik | Admin dan Super Admin boleh menambahkan banyak catatan pada laporan yang ada, termasuk riwayat tanpa batas waktu. Hanya penulis yang boleh mengedit atau menghapus catatan sendiri. Employee membaca catatan laporan sendiri. |
| FR-TGT-001 | Buat target | Title, nilai positif, unit, start/end valid; description opsional; creator dari session |
| FR-TGT-002–003 | Assign dan lihat target | Employee aktif; assignment unik; hanya target ditugaskan; histori dan kontribusi sendiri tersedia |
| FR-TGT-004 | Catat Activity | Assignment milik sendiri, title, description opsional, result value, activity date; langsung menambah progres tanpa approval; boleh melampaui 100% selama periode aktif |
| FR-TGT-005–006 | Edit/delete Activity (Proposed) | Hanya milik sendiri dalam periode; audit; hitung ulang progres; setelah periode ditolak |
| FR-TGT-007 | Progres kolektif | SUM seluruh result_value dihitung sekali; 125/100 = 125%; sisa max(target-hasil,0); kontribusi per Employee |
| FR-TGT-008 | Lifecycle (Proposed) | Upcoming/Active/Ended terpisah dari Achieved; Active + Achieved tetap menerima aktivitas |
| FR-TGT-009–010 | Monitoring/update/delete | Detail assignment, kontribusi, histori, filter; perubahan diaudit; cegah penghapusan yang merusak histori (Proposed) |
| FR-DSH-001–003 | Dashboard per role (Proposed) | Super Admin: ringkasan global; Admin: operasional; Employee: absensi, jadwal, laporan, target pribadi; data sesuai permission dan empty state |
| FR-RPT-001–003 | Reporting | Attendance, Daily Report, Target Report; filter tanggal/Employee/Division, summary/detail; progres kolektif tidak berubah denominator akibat filter kontribusi |
| FR-RPT-004–005 | Export Excel/PDF | File valid, seluruh hasil filter bukan hanya pagination, header/periode, PDF terbaca, tanpa data sensitif atau formula injection; foto tidak ikut secara default (Proposed) |
| FR-LOG-001–002 | Audit | Actor/event/subject/waktu; filter actor/event/periode; hanya Super Admin; tidak dapat diubah secara operasional; tanpa password/token |

## 6. User flows
- Login → validasi Laravel → session NextAuth → dashboard role.
- Attendance → kamera/GPS → selfie/preview → BFF → validasi → watermark/storage → refresh.
- Daily Report → cek jadwal dan check-in → create/edit → validasi backend → simpan → refresh.
- Target → Admin membuat/assign → Employee mencatat aktivitas → validasi → simpan → progres otomatis → monitoring.
- Reporting → pilih jenis/filter → summary/detail → pilih Excel/PDF → authorize → generate → download.

## 7. Business rules khusus
Daily Report independen dari Target, Activity dan Customer. Check-in sebelum jam mulai langsung membuka akses. Check-out tidak menutupnya. Pada jam selesai tepat (misalnya 16:00:00 WIB) akses tulis terkunci. Perubahan jadwal langsung membuka atau mengunci ulang hari berjalan. Laporan yang telah dikirim tetap sah, waktu dan tenggat saat pengiriman pertama tetap. Riwayat hanya baca. Catatan teks biasa tidak mengubah status, hak kirim/edit, waktu, atau deadline dan tidak memulai persetujuan atau revisi.

Target kolektif: nilai target tidak dibagi per Employee. Achievement = SUM(result_value); progress = achievement / target_value × 100; kontribusi = SUM per assignment. Tidak ada approval. Target mencapai 100% tidak dikunci. Validasi nonnegatif dan tanggal backdated masih Proposed.

## 8. Navigasi (Proposed)
Super Admin: Dashboard, Data Master, Attendance, Daily Report, Target & Activity, Reporting, Activity Logs, Settings, Profile. Admin sama tanpa Logs/Settings. Employee: Dashboard, Attendance/Calendar, Daily Report/History, My Targets/My Activities, Profile.

## 9. Risks, assumptions dan open decisions
GPS/selfie bukan jaminan identitas/lokasi; audit untuk aktivitas tanpa approval; backup sebelum migration; private storage; optimasi export. Hari kerja/libur, absensi lintas tengah malam, check-out awal, batas detik, efektivitas jadwal, permission detail, edit/delete Activity, perubahan target aktif, penghapusan assignment, retensi foto/GPS, reverse geocoding, upload size, export range, nasib marketing_post_analyses, password recovery, koreksi absensi, backdated Activity dan definisi wajib melapor masih TBD.

## 10. Referensi
[Database](DATABASE.md) · [API](API.md) · [Architecture](ARCHITECTURE.md) · [Roadmap](ROADMAP.md)


## Backlog produk setelah Phase 4.2

- Ringkasan absensi perlu warna semantik dan ikon untuk membedakan sudah check-in, sudah check-out dan belum check-in. Pertahankan label teks. Sudah check-out merupakan bagian dari sudah check-in. Belum check-in tidak otomatis berarti pelanggaran.
- Karyawan perlu dapat mengajukan izin atau cuti. Admin perlu menerima informasi pengajuan dan memantau permintaan. Integrasi mendatang mencakup ringkasan absensi dan kalender karyawan. Alur persetujuan, hak akses, kategori, lampiran, mekanisme pemberitahuan dan pengecualian Daily Report menunggu keputusan produk. Belum ada perubahan status absensi.
