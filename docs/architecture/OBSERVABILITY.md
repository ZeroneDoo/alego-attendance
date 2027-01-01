# Observabilitas dan operasi terbatas

## Bukti saat audit

PARTIAL · NOT_VERIFIED. [Rute](../../backend/routes/api.php) memakai Sanctum. GET /api/monitoring/{section} hanya untuk Operator dengan overview, traffic, performance, health, errors atau anomalies. POST /api/telemetry/view menerima empat peran terautentikasi untuk pelaporan kunjungan. Mengirim kunjungan tidak memberi akses laporan. [Controller](../../backend/app/Http/Controllers/API/MonitoringController.php) memilih Health atau MonitoringRepository. [Penjadwal](../../backend/routes/console.php) sudah memanggil MonitorSchedule. Periksa kembali perbedaan batas prune lama dengan [matriks target](../shared/FILE_STORAGE.md) sebelum perubahan.

## PROPOSED · Kontrak dan agregasi

Pertahankan NextAuth, BFF, Sanctum dan pemeriksaan Laravel. Gunakan REST melalui BFF untuk membaca ringkasan penggunaan, tren dan daftar sesi berpaginasi. Perintah pencabutan membawa referensi sesi aman, alasan dan konfirmasi. Untuk galat, pisahkan daftar grup, detail tersanitasi, catatan dan perubahan status dari kejadian asli. Untuk kesehatan, pisahkan pembacaan sampel dari retry satu pekerjaan atau peralihan maintenance. Tidak ada endpoint baru yang diklaim tersedia.

```mermaid
flowchart LR
 A[Perangkat berizin] --> B[Presence sementara per sesi]
 B --> C[Status akun paling aktif]
 A --> D[Batch kunjungan terpilah]
 D --> E[Queue dan agregasi terjadwal]
 E --> F{Agregat tervalidasi?}
 F -->|Ya| G[Retensi sumber sesuai usia]
 F -->|Tidak| H[Simpan sumber dan ulang aman]
 E --> I[Cache ringkasan Operator]
 C --> I
```

[WebSocket](REALTIME.md) membawa transisi aktivitas minimum tanpa data input. PROPOSED — Gunakan tenggang 60 detik setelah koneksi terakhir putus untuk menoleransi reconnect singkat. Nilai ini masih NEEDS_VERIFICATION. Batalkan putus tertunda saat koneksi sah pulih. Saat realtime gagal batasi sinkronisasi ke panel aktif dan tandai data usang. Jangan hitung polling sebagai aktivitas. Deduplikasi batch, gabungkan interval aktif perangkat yang bertumpuk untuk estimasi akun dan pisahkan sesi dari pengguna unik. Hitung agregat WIB harian serta bulanan. Simpan penanda keberhasilan untuk tiap periode sebelum pembersihan.

## Kolektor dan alert

PROPOSED — Kolektor terbatas di luar aplikasi membaca hanya penghitung total VPS dan daftar container Alego yang diizinkan. Kirim sampel terautentikasi berisi jenis metrik, waktu dan nilai terbatas, tanpa daftar proses, nama aplikasi lain, argumen, environment atau konfigurasi. Tanpa mount Docker socket pada container aplikasi, shell, SQL bebas atau container privileged. Cache per cakupan, satu pengambilan bersama bagi semua pemirsa. Jika sampel usang, tampilkan waktu pengukuran dan Unknown. Jangan anggap kegagalan membaca host sebagai angka nol.

Fingerprint menggunakan sumber, kelas galat, pola rute dan lokasi kode tersanitasi tanpa nilai parameter. Hitung kejadian dan pengguna berbeda tanpa memublikasikan isi. Pisahkan catatan penanganan dan masa simpannya dari grup. Beri tahu Operator saat insiden penting muncul atau meningkat. Kelompokkan alert berulang dan catat pemulihan. Pemeriksaan uptime eksternal gratis opsional sesudah verifikasi ketersediaan dan privasi penyedia. Endpoint publik bila diperlukan hanya menyatakan hidup atau tidak tanpa versi, dependensi atau diagnostik.

### Ambang awal PROPOSED · NEEDS_VERIFICATION

| Sinyal | Peringatan | Kritis |
|---|---|---|
| CPU dan RAM efektif | 80% | 95% |
| Disk, PID dan koneksi database terhadap batas | 75% | 90% |
| Waktu respons API | 1 detik | 3 detik |
| Pekerjaan tertua menunggu | 2 menit | 10 menit |
| Pemeriksaan kesehatan gagal berturut-turut | 2 | 3 |

Gunakan pelampauan berkelanjutan bila relevan. Jendela evaluasi, cara menghitung RAM efektif, batas koneksi serta beban aktual belum diukur. Ikuti [respons kapasitas disk](STORAGE.md) termasuk kondisi darurat 95%.

### Interval awal

Galat baru secara realtime. API, database, CPU, RAM, PID, queue, scheduler dan WebSocket setiap 60 detik. Kapasitas disk lima menit, kategori penyimpanan enam jam, ukuran database satu jam dan status backup setiap selesai pekerjaan. Semua berbagi cache. Periksa biaya pengambilan sebelum peluncuran. Saat aplikasi tidak tersedia sepenuhnya, pemeriksaan internal sendiri tidak cukup. Lihat [mode pemeliharaan](../modules/25-error-logs-system-health/README.md).
