# Sinkronisasi realtime

APPROVED · NEEDS_VERIFICATION · NOT_VERIFIED

REST tetap sumber kebenaran, WebSocket jalur utama perubahan saat terhubung. [Kotak masuk](../modules/20-notifications/README.md) menyimpan pesan. [Web Push](PWA_PUSH.md) memberi sinyal opsional saat pengguna tidak sedang membuka aplikasi.

## PROPOSED · Laravel Broadcasting, Reverb, Echo dan pusher-js

```mermaid
sequenceDiagram
 participant UI as Next.js
 participant B as BFF
 participant L as Laravel
 participant W as Worker dan Reverb
 UI->>B: Minta otorisasi kanal privat
 B->>L: Periksa sesi Sanctum dan hak objek
 L-->>B: Otorisasi terbatas kanal
 B-->>UI: Hasil otorisasi tanpa token server
 L->>L: Commit transaksi bisnis
 L->>W: Antrekan event setelah commit
 W-->>UI: WSS melalui Nginx, sinyal perubahan
 UI->>B: Baca ulang cakupan terkait
 B->>L: Validasi ulang lalu ambil versi terkini
```

Gunakan sesi NextAuth pada BFF. Jangan berikan token Sanctum atau kredensial server ke JavaScript. Laravel memeriksa akun aktif, peran, kepemilikan atau keanggotaan untuk kanal privat akun, target dan teknis. Nama kanal tidak membuktikan izin. Jangan siarkan data bisnis sensitif. Saat hak dicabut hentikan akses kanal yang ada dan cegah langganan ulang tanpa izin. Saat logout, ganti akun atau deaktivasi, putuskan koneksi, bersihkan cache dan antrean lokal akun lama serta cabut langganan Push terkait.

Sertakan identitas event, jenis objek, cakupan dan revisi bila tersedia. Abaikan duplikat dan revisi lama. Saat urutan terputus atau revisi tidak tersedia, baca ulang lewat REST. Perbarui atau invalidasi hanya query TanStack Query yang cocok dengan akun dan objek. Audit hanya memberi indikator baru. Jangan muat ulang halaman.

[Antrean perpindahan](../../frontend_v2/features/target/data/movement.ts) tetap per akun dan target. Jangan menimpa proyeksi optimistis dengan snapshot lama. Cocokkan konfirmasi tulis lokal, tahan rekonsiliasi yang berbenturan, ambil revisi server, proyeksikan ulang niat sah yang tersisa dan batalkan hanya perubahan gagal. Jika hak hilang, hentikan penulisan dan buang data terlarang.

Sambung ulang dengan jeda bertambah dan variasi acak, otorisasi ulang lalu rekonsiliasi query aktif untuk event terlewat. Polling terbatas hanya saat terputus untuk layar aktif, hentikan saat normal atau keluar. Parameter jeda dan batas koneksi masih PROPOSED. Lihat [operasi VPS](QUEUE_SCHEDULER.md).
