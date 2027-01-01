# MOD-19 · Dasbor

APPROVED · PARTIAL · NOT_VERIFIED

Bantu setiap peran melihat kondisi terkini dan membuka pekerjaan yang menjadi kewenangannya. Tanpa sidebar analitik terpisah. Evaluasi kinerja dan peringkat tetap ON_HOLD.

## Hak dan kebutuhan target

| Aktor | Tampilan dan tindakan |
|---|---|
| Super Admin | Pantau Operasional dan CRM seluruh perusahaan. Absensi dan target hanya pantau. Hak kelola lain tetap mengikuti [RBAC](../../shared/RBAC_MATRIX.md) |
| Admin | Kedua tab, pintasan persetujuan tertunda melalui detail izin yang sama dan tambah cepat karyawan, pelanggan, target serta agenda |
| Employee | Kehadiran pribadi dan pekerjaan berizin, tanpa Planning & Events |
| Operator | Kesehatan sistem, pemakaian aplikasi dan penyimpanan, status cadangan, galat terkini serta ringkasan Audit Trail tanpa data bisnis yang tidak diperlukan |

- DSH-FR-001 — Tab awal Operasional memuat ringkasan dan status kehadiran aktual, progres laporan, diagram batang absensi tujuh hari, grafik area tren laporan, lima agenda terdekat, ringkasan izin dan hal yang memerlukan perhatian.
- DSH-FR-002 — Tab CRM mengikuti [MOD-18](../18-crm-analytics/README.md). Tampilkan total pelanggan, target aktif, tugas selesai, tindak lanjut hari ini, distribusi status target dan tugas, tren CRM, lima target prioritas atau mendekati tenggat beserta progres dan capaian bila aktif, lima aktivitas terbaru berizin, pemilik atau penerima nonaktif, pekerjaan terlambat dan tugas tanpa penerima.
- DSH-FR-003 — Sapa E menurut WIB. Kartu utama gradasi emerald memuat jam berjalan, waktu masuk dan pulang aktual, durasi berjalan dan aksi absensi. Sertakan pintasan buat atau edit laporan, ringkasan absensi pribadi dan tampilan bulanan, ringkasan tugas, tugas terkait dan ditugaskan serta pengingat tindak lanjut. Gunakan Task Drawer yang ada dengan aksi Buka Target.
- DSH-BR-001 — Periode laporan awal bulan berjalan WIB. Perubahan periode tidak menyembunyikan perhatian saat ini. Validasi peran dan objek pada kartu, tujuan berfilter serta API. Audit aksi bisnis di modul sumber, bukan klik kartu.

## Alur Employee

```mermaid
flowchart TD
 A[Pilih pulang] --> B{Sesi tanggal masuk masih sah?}
 B -->|Tidak| C[Ikuti aturan koreksi atau izin]
 B -->|Ya| D{Laporan sudah dikirim?}
 D -->|Belum| E[Form laporan yang ada]
 E -->|Sukses| F[Dialog pulang yang ada]
 D -->|Ya| F
 F -->|Batal| G[Laporan tetap ada]
```

DSH-BR-002 — Gunakan tanggal masuk untuk satu sesi aktif sebelum 04.00 WIB hari berikutnya. Masuk sukarela pada libur mewajibkan laporan. Izin disetujui memblokir aksi yang bertentangan. Periksa ulang di server sebelum simpan. Lihat [absensi](../07-attendance/README.md) dan [laporan](../10-daily-report/README.md).

## UI, data dan kondisi saat audit

Kartu dapat diklik dengan keyboard atau sentuhan. Gunakan shadcn responsif, Recharts bertema Alego, skeleton berdimensi tetap dan retry mandiri per panel. Bedakan nol, belum ada data dan gagal. Sinkronkan hanya query terkait melalui [realtime](../../architecture/REALTIME.md).

[Halaman](../../../frontend_v2/app/%28admin%29/dashboard/page.tsx) memilih tampilan per peran. [ManagementSummary](../../../frontend_v2/features/dashboard/presentation/components/ManagementSummary.tsx) membaca monitoring dan daftar laporan serta grafik kehadiran. E memakai AttendanceSnapshot dan O memakai MonitoringPage. Kontrak tersedia mencakup GET /api/attendances/monitoring, GET /api/my/daily-reports/today, GET /api/monitoring/overview khusus O dan [GET CRM](../18-crm-analytics/API.md). Panel terpadu dan koordinasi checkout belum terbukti lengkap.

PROPOSED — Gabungkan pembacaan melalui BFF per panel berisi cakupan, periode, total dan daftar berizin. Kontrak tambahan untuk agenda, jadwal hari ini dan status cadangan menunggu modul sumber. Jangan gunakan produktivitas sebagai pengganti.

## Penerimaan dan regresi

- DSH-TC-001 — Buka empat peran, cek pintasan Admin dan tolak navigasi langsung E ke agenda. Ubah periode, pertahankan perhatian kini. Gagal satu panel tidak memblokir yang lain.
- DSH-TC-002 — Uji masuk libur, izin aktif, laporan belum ada, batal setelah kirim, 03.59 dan penolakan pulang sesi lama mulai 04.00 WIB tanpa memblokir masuk baru yang sah. Pastikan drawer membuka target sah saja.

Dependensi tambahan MOD-09, MOD-15, MOD-17, MOD-21 dan MOD-24–27. NEEDS_CLARIFICATION untuk urutan target prioritas yang memiliki tenggat sama.

Lihat [GAP-19](../../development/IMPLEMENTATION_GAPS.md) dan [rute Laravel saat audit](../../../backend/routes/api.php).

Dasbor Operator memakai [penggunaan](../24-application-usage/README.md), [kesehatan dan aktivasi maintenance manual](../25-error-logs-system-health/README.md), [backup](../26-backup-recovery/README.md) dan [kapasitas](../27-storage-management/README.md). Agenda tetap hanya untuk Admin dan Super Admin.
