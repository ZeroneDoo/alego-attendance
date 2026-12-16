# Alego — API

Version 1.0.0 | 14 Desember 2026 | Draft for Review

## Contract (Proposed)
Base `/api`; Laravel Sanctum bearer token forwarded by Next.js BFF; JSON except multipart uploads and binary export. Route names must match existing Laravel routes before implementation. Authorization and ownership checked server-side.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /auth/login | Login |
| POST | /auth/logout | Logout/revoke |
| GET | /auth/me | Current user |
| GET | /employees | List |
| POST | /employees | Create |
| GET | /employees/{id} | Detail |
| PATCH | /employees/{id} | Update |
| PATCH | /employees/{id}/status | Active status |
| GET | /divisions | List |
| POST | /divisions | Create |
| GET | /divisions/{id} | Detail |
| PATCH | /divisions/{id} | Update |
| PATCH | /divisions/{id}/status | Active status |
| GET | /work-schedule | Global schedule |
| PUT | /work-schedule | Super Admin update (Phase 4.1) |
| GET | /daily-reports | Admin list |
| GET | /daily-reports/{id} | Admin detail |
| GET | /my/daily-reports | History |
| GET | /my/daily-reports/today | Today |
| GET | /daily-reports/monitoring | Monitoring |
| GET | /my/daily-reports/{id} | Own detail |
| POST | /my/daily-reports | Create |
| PUT | /my/daily-reports/{id} | Update |
| GET | /targets | List |
| POST | /targets | Create |
| GET | /targets/{id} | Detail |
| PATCH | /targets/{id} | Update |
| DELETE | /targets/{id} | Delete subject to policy |
| GET | /targets/{id}/assignments | List |
| POST | /targets/{id}/assignments | Assign |
| DELETE | /targets/{id}/assignments/{assignmentId} | Remove subject to policy |
| GET | /targets/{id}/progress | Progress |
| GET | /targets/{id}/activities | Monitoring |
| GET | /my/targets | Assigned targets |
| GET | /my/targets/{id} | Assigned detail |
| GET | /my/targets/{id}/activities | Own activities |
| POST | /my/targets/{id}/activities | Create |
| PATCH | /my/activities/{id} | Update (Proposed) |
| DELETE | /my/activities/{id} | Delete (Proposed) |
| GET | /dashboard | Role-based dashboard |
| GET | /reports/attendance | Attendance report |
| GET | /reports/daily-reports | Daily report |
| GET | /reports/targets | Target report |
| GET | /reports/attendance/export | Export |
| GET | /reports/daily-reports/export | Export |
| GET | /reports/targets/export | Export |
| GET | /activity-logs | Audit list |
| GET | /activity-logs/{id} | Audit detail |

## Request examples
Untuk Attendance, gunakan kontrak Laravel Phase 3.1 di bawah. Endpoint usulan `/my/attendances` tidak terdaftar.

Daily Report:
```json
{"title":"Daily Marketing Activities","description":"Follow-up dan materi promosi."}
```
Ketersediaan ada dalam respons today, lihat kontrak Phase 4.3 di bawah.
Target:
```json
{"title":"Lead Generation December","description":"Meningkatkan leads","target_value":100,"unit":"Leads","start_date":"2026-12-01","end_date":"2026-12-31"}
```
Assignment: `{"employee_ids":[3,4]}`. Activity: `{"title":"Prospecting","description":"Pencarian calon customer","result_value":20,"activity_date":"2026-12-14"}`. Assignment derived from authenticated Employee.

Export: `GET /api/reports/attendance/export?format=xlsx&start_date=2026-12-01&end_date=2026-12-31&division_id=1`. Format xlsx/pdf; filter Employee/Division/date; entire filtered result. Forward Content-Type and Content-Disposition; no JSON parsing of binary response.

## Response standard
```json
{"success":true,"message":"Data berhasil disimpan","data":{}}
```
```json
{"success":false,"message":"Data tidak valid","errors":{"title":["Title wajib diisi."]}}
```
Business error may add `code` (Proposed). HTTP 200 success, 201 created, 400 invalid request, 401 unauthenticated, 403 forbidden, 404 missing, 409 conflict, 422 validation/business rule, 429 rate limit, 500 internal error.

Proposed error codes: ACCOUNT_INACTIVE, ATTENDANCE_ALREADY_CHECKED_IN, ATTENDANCE_ALREADY_CHECKED_OUT, ATTENDANCE_CHECK_IN_REQUIRED, ATTENDANCE_INVALID_LOCATION, DAILY_REPORT_ALREADY_EXISTS, DAILY_REPORT_CHECK_IN_REQUIRED, DAILY_REPORT_WINDOW_CLOSED, DAILY_REPORT_NOT_EDITABLE, TARGET_NOT_ASSIGNED, TARGET_NOT_STARTED, TARGET_PERIOD_ENDED, TARGET_INVALID_RESULT, REPORT_INVALID_FORMAT, REPORT_INVALID_DATE_RANGE.

[PRD](PRD.md) · [Architecture](ARCHITECTURE.md)


## Attendance — kontrak Laravel Phase 3.1

Diverifikasi 15 Desember 2026. Semua path tabel memakai prefiks `/api/attendances`. Gunakan Sanctum Bearer di sisi server dan `Accept: application/json`.

### Akses browser melalui BFF (Phase 3.2)

Ganti prefiks tabel dengan `/api/bff/attendances` untuk kesepuluh operasi. Metode dan sufiks tetap sama. Gunakan sesi NextAuth same-origin. BFF mengambil token di server dan Laravel memeriksa akun, role dan kepemilikan. Semua respons handler bersifat `private, no-store`.

- GET riwayat dan daftar menerima `date`, `start_date`, `end_date`, `week_start`, `page`, `per_page`, `limit`. Daftar admin dan monitoring juga menerima `employee_id`, `division_id`, `account_status` (default `active`, gunakan `all` untuk riwayat lintas status). Kalender memakai `month=YYYY-MM`. Gunakan nomor halaman melalui BFF, jangan ikuti URL pagination Laravel langsung.
- POST check-in dan check-out memakai FormData berisi File `photo`, `latitude`, `longitude` dan opsional `accuracy`. Nilai nol dipertahankan. BFF menyaring field dan fetch membuat boundary baru. Origin browser harus sesuai origin publik `NEXTAUTH_URL`. Form rusak menghasilkan 400, origin asing 403, format selain multipart 415. Validasi Laravel 422 mempertahankan `errors` per field. Tanpa sesi 401, akses terlarang 403, resource tidak ditemukan 404, koneksi upstream gagal 502.
- `attendanceRepository.photoUrl(id, kind)` menghasilkan path same-origin untuk GET `/{id}/photos/{kind}` dengan ID positif dan kind `check-in` atau `check-out`. Gunakan langsung sebagai sumber gambar tanpa optimasi Next.js. Respons sukses berupa stream gambar dengan MIME asli dan `nosniff`. Respons gagal berupa JSON.
- Kontrak TypeScript di `frontend_v2/features/attendance/data/types/attendance.type.ts` mengikuti `ApiResponse<T>`. Gunakan `data` untuk membaca hasil query dan mutasi, termasuk `TodayAttendance`, `AttendanceCalendar`, `AttendanceMonitoring` dan `AttendancePage<T>`. Pertahankan tanggal Asia/Jakarta dari server dan koordinat desimal berbentuk string. Pencarian nama melalui master Employee memakai `search` dan `role=employee`. Monitoring hanya menerima ID hasil pilihan melalui `employee_id`.

| Metode | Path setelah prefiks | Akses akun aktif | Hasil sukses |
|---|---|---|---|
| POST | `/check-in` | employee | 201 Record |
| POST | `/check-out` | employee | 200 Record yang sama |
| GET | `/my-attendance` | employee | 200 Page<Record> pribadi |
| GET | `/my-attendance/today` | employee | 200 {date, attendance: Record atau null} |
| GET | `/my-attendance/calendar?month=2026-12` | employee | 200 kalender |
| GET | `/my-attendance/{id}` | employee | 200 Record pribadi |
| GET | `/` (prefiks tanpa slash akhir) | admin, super_admin | 200 Page<Record dengan employee> |
| GET | `/{id}` | admin, super_admin | 200 Record dengan employee |
| GET | `/monitoring` | admin, super_admin | 200 matriks karyawan dan ringkasan harian |
| GET | `/{id}/photos/{kind}` | pemilik, admin, super_admin | 200 stream gambar inline |

`id` selalu ID numerik catatan absensi. JSON sukses memakai `{"success":true,"message":"…","data":...}`. Seluruh contoh berikut memakai nilai ilustratif, bukan data organisasi.

### Mutasi

Kedua POST memakai multipart/form-data. Nama kolom sama untuk kedua tindakan. Kirim file baru pada setiap tindakan. Batas teknis request saat ini adalah 5120 KiB dan maksimum 4096 piksel pada masing-masing sisi. JPEG, PNG dan WebP harus dapat didekode. GPS wajib numerik, latitude dari -90 sampai 90 dan longitude dari -180 sampai 180, inklusif. `accuracy` opsional, nonnegatif, divalidasi tetapi belum disimpan. Identitas, waktu, tanggal, status, alamat dan watermark dari klien tidak digunakan. Zona waktu server saat ini Asia/Jakarta.

```text
POST /api/attendances/check-in
photo=<file JPEG>
latitude=-6.1234567
longitude=106.7890123
```

Respons 201, contoh Record lengkap untuk check-in:

```json
{
  "success": true,
  "message": "Check-in berhasil dilakukan.",
  "data": {
    "id": 41, "employee_id": 7, "attendance_date": "2026-12-15",
    "check_in_at": "2026-12-15T08:00:00+07:00",
    "check_in_latitude": "-6.1234567", "check_in_longitude": "106.7890123",
    "status": "checked_in",
    "created_at": "2026-12-15T01:00:00.000000Z",
    "updated_at": "2026-12-15T01:00:00.000000Z",
    "has_check_in_photo": true, "has_check_out_photo": false,
    "duration_seconds": null
  }
}
```

```text
POST /api/attendances/check-out
photo=<file PNG>
latitude=-6.1200000
longitude=106.7800000
```

Respons 200:

```json
{
  "success": true,
  "message": "Check-out berhasil dilakukan.",
  "data": {
    "id": 41, "employee_id": 7, "attendance_date": "2026-12-15",
    "check_in_at": "2026-12-15T08:00:00+07:00",
    "check_in_latitude": "-6.1234567", "check_in_longitude": "106.7890123",
    "check_in_address": null,
    "check_out_at": "2026-12-15T16:00:00+07:00",
    "check_out_latitude": "-6.1200000", "check_out_longitude": "106.7800000",
    "check_out_address": null, "status": "completed",
    "created_at": "2026-12-15T01:00:00.000000Z",
    "updated_at": "2026-12-15T09:00:00.000000Z",
    "has_check_in_photo": true, "has_check_out_photo": true,
    "duration_seconds": 28800
  }
}
```

Pada hasil create, field nullable yang belum diisi dapat tidak muncul. Pada pembacaan ulang, nilainya null. Koordinat diserialisasi sebagai string desimal tujuh digit. Timestamp check-in/out memakai offset server. Timestamp audit Eloquent memakai UTC. Durasi adalah selisih detik, null jika belum final atau waktu historis tidak valid. Catatan baru menggunakan status implementasi lama `checked_in` lalu `completed`. Istilah `checked_out` pada usulan DATABASE.md belum mengganti nilai tersimpan. Gunakan timestamp sebagai acuan saat membaca data lama.

Satu check-in dan satu check-out per tanggal server. Check-out wajib memiliki check-in pada tanggal server yang sama dan waktunya tidak lebih awal. Tidak ada jam wajib, pembatasan lokasi atau klasifikasi disiplin. Penanganan shift lintas tengah malam belum diputuskan.

### Filter dan pagination

- List catatan dan monitoring menerima `date=YYYY-MM-DD`, pasangan `start_date` dan `end_date` inklusif, atau `week_start=YYYY-MM-DD` untuk tujuh tanggal mulai tanggal yang dikirim. Gunakan satu mode tanggal saja. List tanpa tanggal mencakup semua tanggal, urutan terbaru dahulu. Monitoring tanpa tanggal memakai hari ini. Maksimum 366 tanggal per permintaan monitoring untuk membatasi ukuran respons.
- List admin dan monitoring menerima `employee_id`, `division_id` positif dan `account_status=active|all`. Default active. Filter all menyertakan Employee nonaktif untuk riwayat. Status akun, role dan divisi mengikuti profil saat ini. Akun administratif tidak masuk populasi. Detail admin dan foto tetap dapat membaca catatan Employee nonaktif. Filter identitas tidak mengubah cakupan riwayat pribadi.
- `page` mulai 1, `per_page` 1–100 default 10. Alias lama `limit` tetap diterima, per_page didahulukan. Page<T> adalah paginator Laravel berisi `current_page, per_page, total, last_page, from, to, data: T[], first_page_url, last_page_url, next_page_url, prev_page_url, path, links`. from/to dan URL sebelum/sesudah bisa null. BFF harus mempertahankan filter saat mengganti halaman dan memakai nomor halaman, bukan mengakses URL Laravel dari browser.
- Objek `employee` pada detail/list admin berisi `id, employee_code, user_id, division_id, user: {id,name,is_active}, division: {id,name} | null`. Kode dan division_id bisa null.

### Kalender pribadi

`month=YYYY-MM` wajib. Contoh nilai data saat tidak ada catatan:

```json
{"month":"2026-12","today":"2026-12-15","attendances":[]}
```

Array berisi Record pribadi saja, diurutkan berdasarkan attendance_date menaik. Susun kalender sesuai panjang bulan dan cocokkan berdasarkan tanggal. Tanggal yang tidak punya catatan tidak mendapat klasifikasi. Gunakan today untuk membedakan tanggal mendatang.

### Matriks dan ringkasan

`GET /api/attendances/monitoring?week_start=2026-12-14&division_id=3&per_page=10` menghasilkan tujuh elemen summary berurutan. Contoh bentuk data berikut dipersingkat menjadi satu hari dan metadata pagination inti.

```json
{
  "today":"2026-12-15",
  "summary":[{"date":"2026-12-15","checked_in":1,"checked_out":1,"no_check_in":1,"awaiting_check_out":0}],
  "employees":{
    "current_page":1,"per_page":10,"total":2,"last_page":1,"from":1,"to":2,
    "data":[
      {"id":7,"employee_code":"E7","user_id":12,"division_id":3,
       "user":{"id":12,"name":"Contoh A","is_active":true},"division":{"id":3,"name":"Divisi Uji"},
       "attendances":[{"id":41,"employee_id":7,"attendance_date":"2026-12-15","check_in_at":"2026-12-15T08:00:00+07:00","check_out_at":"2026-12-15T16:00:00+07:00","status":"completed","has_check_in_photo":true,"has_check_out_photo":true,"duration_seconds":28800}]},
      {"id":8,"employee_code":"E8","user_id":13,"division_id":3,
       "user":{"id":13,"name":"Contoh B","is_active":true},"division":{"id":3,"name":"Divisi Uji"},"attendances":[]}
    ]
  }
}
```

Baris dipaginasi berdasarkan Employee, urut ID naik. Kolom mengikuti summary.date. Array attendances hanya berisi catatan yang ada dalam rentang, tanpa GPS atau alamat. Gunakan detail untuk lokasi. Ringkasan mencakup semua halaman setelah filter. checked_in menghitung semua yang check-in termasuk yang selesai. checked_out menghitung yang sudah selesai. no_check_in = total Employee dikurangi checked_in. awaiting_check_out = checked_in dikurangi checked_out. Semua angka menggambarkan catatan yang tersedia, bukan kewajiban hadir. Jangan menandai hari libur atau absensi disipliner berdasarkan data kosong.

### Foto dan error

`kind` hanya `check-in` atau `check-out`. Foto baru dibaca sebagai image/jpeg. Foto lama dapat memakai image/png atau image/webp. Header `Cache-Control: private, no-store` dan `X-Content-Type-Options: nosniff`. Tidak ada path file atau URL publik pada Record. Flag foto menunjukkan referensi dalam database, file yang hilang tetap dapat menghasilkan 404.

- 401 tanpa autentikasi. 403 role tidak sesuai atau akun nonaktif. Middleware role mengembalikan success false, message dan data null.
- 404 untuk profil yang tidak ada, record tidak ditemukan, bukan milik pemohon, atau foto tidak tersedia.
- 422 untuk validasi input dan transisi tidak sah termasuk duplikasi. `errors` memetakan nama field ke array pesan. Kunci `attendance` menandakan pelanggaran transisi.
- 500 untuk kegagalan internal termasuk pemrosesan foto atau penyimpanan. Detail internal tidak diteruskan ke pemanggil.

```json
{"success":false,"message":"Data tidak valid.","errors":{"attendance":["Kamu sudah melakukan check-in hari ini."]}}
```

## Work Schedule — Phase 4.1 · Laravel terverifikasi

Sanctum dan akun aktif wajib. Gunakan Accept: application/json. GET /api/work-schedule tanpa parameter tersedia bagi super_admin, admin dan employee. PUT /api/work-schedule khusus super_admin memakai Content-Type: application/json. Belum ada BFF jadwal.

Contoh PUT

```json
{"start_time":"08:30","end_time":"17:00"}
```

Respons 200 PUT dan GET setelah perubahan

```json
{"success":true,"message":"Jadwal kerja.","data":{"id":1,"start_time":"08:30","end_time":"17:00","timezone":"Asia/Jakarta"}}
```

Kedua jam wajib berupa string HH:mm 24 jam pada hari yang sama. Jam selesai harus lebih besar. Field tambahan termasuk ID, zona waktu dan timestamp diabaikan. PUT identik mengembalikan 200 tanpa log baru. Tanpa autentikasi 401, akun nonaktif atau role terlarang 403, metode POST/PATCH/DELETE 405, kegagalan internal 500. Semua kesalahan memuat success false dan message. RoleMiddleware menambahkan data null untuk 403. Validasi 422 mengirim daftar pesan per field dalam data. ApiResponseClass.sendError menghilangkan data untuk 401, 405 dan 500. Tidak tersedia rute berdasarkan ID.

```json
{"success":false,"message":"Validation errors","data":{"end_time":["Jam selesai harus setelah jam mulai."]}}
```

## Integrasi frontend jadwal · Phase 4.2

GET dan PUT /api/bff/work-schedule meneruskan permintaan terautentikasi ke /api/work-schedule tanpa query tambahan melalui handleBffRequest. Respons private, no-store. BFF memetakan pesan per field Laravel 422 dari data ke errors. Laravel tetap memeriksa akun aktif dan role. Kontrak GET terbuka untuk tiga role aktif, sedangkan halaman /settings dan PUT hanya untuk super_admin. Form hanya mengirim start_time dan end_time. Cache work-schedule memakai ID akun dan diperbarui dari respons PUT sukses.

### Attendance · alamat GPS

POST check-in/check-out dapat mengisi check_in_address/check_out_address (string atau null). GET detail hanya membaca alamat tersimpan. Jika kosong, modal dan watermark baru memakai koordinat. GPS asli tetap disimpan. Tidak ada backfill.

Konfigurasi server ATTENDANCE_NOMINATIM_URL berupa URL reverse lengkap (contoh https://nominatim.openstreetmap.org/reverse untuk uji ringan dengan titik sintetis), kosong untuk menonaktifkan. ATTENDANCE_NOMINATIM_USER_AGENT default Alego-Attendance/1.0. Gunakan cache persisten bersama yang mendukung add atomik, bukan array di luar tes. Cache hasil 24 jam, jeda global 2 detik, timeout 2 detik. Hanya lat/lon serta opsi format dan bahasa dikirim. Untuk GPS pribadi gunakan provider privat yang disetujui. [Kebijakan Nominatim](https://operations.osmfoundation.org/policies/nominatim/). Data © OpenStreetMap contributors.

## Phase 4.3 · Laravel Daily Report dan catatan

Semua path relatif terhadap /api. Sanctum dan akun aktif wajib. Gunakan Accept dan Content-Type application/json. Respons sukses {success:true,message:string,data:...}, HTTP 200 atau 201 saat POST. Belum ada BFF.

| Role | Metode dan path | data |
|---|---|---|
| Employee | GET /my/daily-reports/today | Ketersediaan dan laporan hari ini |
| Employee | GET /my/daily-reports | Paginator laporan sendiri |
| Employee | GET /my/daily-reports/{id} | Laporan sendiri |
| Employee | POST /my/daily-reports, PUT /my/daily-reports/{id} | Laporan tersimpan |
| Employee | GET /my/daily-reports/{id}/notes | Paginator catatan laporan sendiri |
| Admin, Super Admin | GET /daily-reports, GET /daily-reports/{id} | Paginator atau detail laporan beserta employee |
| Admin, Super Admin | GET /daily-reports/monitoring | Ringkasan dan halaman karyawan |
| Admin, Super Admin | GET /daily-reports/{id}/notes, POST /daily-reports/{id}/notes | Paginator atau catatan baru |
| Admin, Super Admin | PUT /daily-reports/{id}/notes/{noteId}, DELETE pada path yang sama | Catatan yang diubah atau null |

**Laporan.** POST/PUT hanya memakai title (1–255 karakter) dan description (1–10.000), string wajib dengan isi nonspasi. Identitas, tanggal dan waktu dari server. Field tambahan diabaikan. Hasil mempunyai id, employee_id, report_date (YYYY-MM-DD), title, description, submitted_at dan deadline_at_submission (ISO 8601 WIB, tetap saat edit), created_at dan updated_at (ISO UTC). Admin juga menerima employee {id,user_id,employee_code,division_id,user:{id,name,is_active},division:{id,name}|null}. Tidak ada penghapusan laporan.

Contoh data today sebelum batas waktu

```json
{"date":"2031-01-09","timezone":"Asia/Jakarta","server_now":"2031-01-09T07:00:00+07:00","deadline_at":"2031-01-09T16:00:00+07:00","has_checked_in":true,"check_in_at":"2031-01-09T06:00:00+07:00","check_out_at":null,"status":"pending","can_submit":true,"can_edit":false,"restriction_reason":null,"report":null}
```

report berisi laporan jika sudah dikirim. Waktu check-in/out nullable. restriction_reason bernilai null, not_checked_in atau deadline_reached. Ikuti can_submit dan can_edit secara terpisah. Check-in hari ini diperlukan, start_time dan check-out tidak membatasi. Saat server_now >= deadline_at akses tulis terkunci. Jadwal baru langsung berlaku hari ini termasuk pembukaan kembali. Riwayat hanya baca.

**Daftar.** Semua paginator Laravel memiliki data[], current_page, last_page, per_page, total, from, to dan tautan. Kirim ulang filter saat berpindah halaman. page 1–1.000.000, per_page 1–100 (default 15). Daftar laporan diurutkan report_date lalu id menurun. Filter date (YYYY-MM-DD) opsional. Daftar admin dan monitoring juga menerima employee_id, division_id dan account_status=active (default) atau all termasuk nonaktif. Populasi mengikuti role employee dan divisi saat ini. Detail dan catatan admin mencakup laporan karyawan nonaktif.

**Monitoring.** date default hari ini, masa depan 422. Filter status opsional. data memuat date, timezone, server_now, deadline_at nullable, summary dan employees (paginator urut employee_id naik). Setiap baris memiliki employee_id, employee_code, name, is_active (flag database 0/1), division_id, division_name, check_in_at, check_out_at, report_id, title, submitted_at dan status. Divisi, absensi atau laporan yang tidak tersedia menghasilkan nilai null. Timestamp pada baris SQL berbentuk YYYY-MM-DD HH:mm:ss WIB.

summary menghitung seluruh populasi setelah semua filter, termasuk status. Lima kategori eksklusif dengan prioritas submitted (laporan ada), not_checked_in (tanpa check-in), unknown (sudah check-in tetapi snapshot historis hilang), pending (sebelum tenggat), missed (mencapai tenggat). Tidak ada baris laporan buatan.

**Catatan.** Body POST/PUT {"note":"Periksa kembali angka penjualan."} berupa teks biasa nonspasi maksimum 5.000 karakter. Objek {id,daily_report_id,user_id,note,created_at,updated_at,author:{id,name,role}}. Timestamps ISO UTC. Urut id naik. Hanya penulis boleh mengubah atau menghapus. Tetap berlaku setelah tenggat dan pada riwayat, tanpa mengubah laporan. Render sebagai teks biasa.

**Kesalahan.** success false dan message. 401 sesi tidak valid, 403 akun nonaktif/role atau penulis tidak sesuai, 404 laporan di luar kepemilikan atau catatan bukan milik laporan, 405 metode tidak tersedia. Pada 422 baca data[field][] untuk Form Request atau errors[field][] untuk aturan bisnis (report, date). Kegagalan audit mengembalikan 500 dan transaksi dibatalkan.

## BFF Daily Report · Phase 4.4–4.5

Ganti awalan /api/ di 13 operasi Laravel Phase 4.3 dengan /api/bff/. Metode HTTP, status upstream dan struktur data sukses tetap sama. Gunakan ID desimal positif, cookie sesi same-origin dan Content-Type application/json untuk POST/PUT. Tidak ada token Laravel pada payload klien. BFF memakai private, no-store, memeriksa origin mutasi termasuk DELETE, membatasi field laporan ke title dan description, serta catatan ke note. Filter yang diteruskan ke validator Laravel hanya page/per_page untuk catatan, ditambah date untuk riwayat, employee_id/division_id/account_status untuk daftar admin dan status untuk monitoring. Pesan validasi 422 tersedia di errors[field][].

Employee memakai /daily-reports, berbeda dari /reports. Riwayat 10 per halaman, catatan 5 per halaman saat detail dibuka. Admin dan Super Admin memakai rute yang sama untuk monitoring. Hak tulis tetap diputuskan Laravel.

### Laporan harian · 4.6–4.7

Monitoring /api/bff/daily-reports/monitoring dipakai juga oleh dashboard manajemen dengan per_page=1. Total memakai employees.total, kategori memakai summary setelah semua filter termasuk status. Dashboard Employee membaca /api/bff/my/daily-reports/today. Kontrak Laravel tetap.
