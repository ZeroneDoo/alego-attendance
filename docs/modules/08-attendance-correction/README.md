# MOD-08 · Koreksi absensi

APPROVED · PARTIAL · NOT_VERIFIED

Perbaiki atau batalkan kehadiran. E menghubungi A langsung tanpa alur permintaan aplikasi.

## Target

- COR-FR-001 — A mencatat manual tanpa GPS atau kamera dan dapat membiarkan masuk terbuka untuk dipulangkan E. Koreksi tanpa syarat laporan dan tanpa membuat laporan fiktif. Alasan wajib termasuk pembatalan, lampiran opsional.
- COR-BR-001 — Tanpa batas usia koreksi selama dalam masa kerja. Pertahankan rekaman awal, GPS, alamat, waktu pengambilan dan watermark sesuai retensi. Hitung ulang durasi efektif, kecualikan pembatalan dari total. Setiap koreksi menambah entri permanen.

## Alur dan akses

Kontak langsung → verifikasi masa kerja → tinjau alasan dan bukti → koreksi atau batalkan → hitung ulang → simpan riwayat.

| Aktor | Aksi dan cakupan |
|---|---|
| A | Koreksi dan batalkan seluruh absensi |
| SA | Pantau saja |
| E | Hubungi A, pulangkan sesi sendiri |
| O | Audit berizin |

## Data dan antarmuka

Tampilkan koreksi pada riwayat khusus dan audit berwenang. Sembunyikan label Manual dan Dikoreksi dari dasbor, pemantauan utama, kalender E, detail biasa serta ekspor reguler.

## Implementasi dan kontrak saat audit

CorrectAttendance mencatat aktor dan evidence. AttendanceDetailModal menampilkan Origin dan Original untuk rekaman manual atau terkoreksi. Rute tulis menerima A dan SA, tanpa aksi pembatalan tersendiri. [Rute Laravel](../../../backend/routes/api.php) · POST attendance-corrections, PATCH attendance-corrections/{id}

Dependensi · MOD-02, MOD-03, MOD-07, MOD-10. [Aturan bersama](../../shared/BUSINESS_RULES.md)

## Selisih dan keputusan terbuka

[GAP-08](../../development/IMPLEMENTATION_GAPS.md) · Batasi penulis ke A, dukung pembatalan terlacak dan pindahkan informasi koreksi dari detail biasa ke riwayat khusus serta periksa retensi.

Siapa yang dapat membaca riwayat khusus untuk absensi pribadi?

## Penerimaan dan kasus batas

COR-TC-001 menguji COR-FR-001 dan COR-BR-001. Tolak SA menulis dan tanggal sebelum bergabung. Koreksi dua kali lalu batalkan. Bukti asli dan seluruh entri bertahan, total berkurang dan laporan tidak tercipta.

Penyimpanan bukti asli dan status pemulihan mengikuti [MOD-27](../27-storage-management/README.md). Arsip berkas tidak mengubah histori koreksi.
