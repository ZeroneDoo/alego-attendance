# MOD-18 · Analitik operasional CRM

APPROVED · PARTIAL · NOT_VERIFIED

Gabungkan ringkasan CRM ke dasbor tanpa halaman sidebar Analytics. Pertahankan backend. Evaluasi produktivitas, pemeringkatan, skor dan KPI berbobot tetap ON_HOLD sesuai MOD-11.

## Kebutuhan dan data target

- ANA-FR-001 — Tampilkan total pelanggan, target aktif, tugas selesai dan tindak lanjut hari ini. Grafik distribusi status tugas dan tren aktivitas memakai Chart resmi shadcn dengan Recharts yang ada dan tema emerald Alego.
- ANA-FR-002 — Tampilkan maksimal lima target prioritas atau terdekat tenggatnya dengan progres tugas dan capaian numerik, serta lima aktivitas berizin terbaru. Ringkasan status hubungan pelanggan berada di halaman Pelanggan.

## Aturan dan alur

- ANA-BR-001 — Periode hari ini, minggu ini, bulan ini (bawaan), tahun ini atau rentang khusus. Pengingat operasional saat ini tetap independen dari filter historis.
- ANA-BR-002 — Batasi data sebelum agregasi. Satu tugas dengan beberapa penerima dihitung sekali pada total perusahaan.

Tentukan cakupan aktor → pisahkan metrik periode dan pengingat kini → agregasi per objek → tampilkan ringkasan dan daftar berizin.

## Izin target

| Aktor | Cakupan |
|---|---|
| Super Admin | Operasional seluruh perusahaan |
| Admin | Operasional seluruh perusahaan |
| Employee | Pribadi dan pekerjaan yang ditugaskan sesuai izin |
| Operator | Pemantauan teknis saja |

## Antarmuka

Bagian Perlu perhatian memuat tugas, target dan tindak lanjut terlambat, penerima nonaktif serta tugas tanpa penerima. Pisahkan persentase capaian dari progres tugas.

## Implementasi saat audit dan selisih

GetCrmAnalytics memuat tujuh operasi termasuk productivity. Overview memberikan pelanggan aktif hanya kepada A dan SA. Belum ada periode minggu ini atau ringkasan khusus jadwal hari ini pada overview. Jangan menyamakan statistik lama dengan definisi target baru. [GAP-18 dan bukti sumber](../../development/IMPLEMENTATION_GAPS.md).

[Rute Laravel](../../../backend/routes/api.php) di bawah /api · [Tujuh kontrak GET dan otorisasi 5.6A](API.md).

Dependensi · MOD-02, MOD-03, MOD-11, MOD-13, MOD-14, MOD-15, MOD-16, MOD-17, MOD-19. Lihat [aturan bersama](../../shared/BUSINESS_RULES.md).

## Penerimaan dan regresi

- ANA-TC-001 — Bandingkan total perusahaan untuk satu tugas dengan dua penerima terhadap masing-masing cakupan pribadi. Tolak Operator dan akses E lintas pengguna. Uji data kosong dan penyebut nol.
- ANA-TC-002 — Ganti ke periode lampau. Pengingat hari ini tidak bergeser. Pastikan hanya lima aktivitas berizin terbaru, maksimal lima target dan tanpa peringkat.

## DOC-02.1 · APPROVED

ANA-BR-003 — [Dasbor](../19-dashboard/README.md) menampilkan pemilik dan penerima nonaktif, capaian aktual menurut TGT-BR-005 dan progres hasil TSK-BR-004. Keluarkan tindak lanjut tertangguh dari pengingat aktif sesuai FLW-BR-003.

## NEEDS_CLARIFICATION

Bagaimana menghitung total pelanggan bagi E, memaknai target aktif yang sudah selesai, mengurutkan prioritas versus tenggat dan memilih metrik yang mengikuti periode?
