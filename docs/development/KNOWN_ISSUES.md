# Masalah terbuka

Dialog Safari kadang tidak merespons. Catat perangkat, versi, urutan lapisan, elemen fokus dan hasil hit-test saat gagal. Lihat [QA](QA_CHECKLIST.md). Konflik produk ada di [analisis gap](IMPLEMENTATION_GAPS.md).

## UI-HF-01 · Verifikasi Safari fisik tertunda

Pada Safari, laporan formulir yang tidak bisa diklik atau ditutup masih terbuka. Di Chrome 160 simulasi aktivasi tanpa fokus (mousedown dibatalkan) sebelumnya mengembalikan fokus ke body sesudah X Divisi. Fallback pemicu kini lulus. Ini belum menjelaskan macetnya Safari. Tap ketika konten masih bergerak perlu diuji terpisah. Ikuti [langkah perangkat](QA_CHECKLIST.md#imp-04a-iphone) dan [bukti](../PROGRESS.md#imp-04a).

### Hasil IMP-04A.1

Dua kegagalan fokus terkonfirmasi melalui trace pada WebKit Windows desktop dan sentuh. showModal kehilangan pemicu navigasi saat tombol tidak menerima fokus klik. Setelah submit anak, Sheet dapat tetap menjadi elemen aktif sehingga fallback lama yang hanya mengenali body tidak bekerja. Kedua jalur lulus setelah perbaikan. Tidak ditemukan bukti macet klik atau tutup pada fixture akhir. Laporan perangkat Apple masih memerlukan [verifikasi rilis](QA_CHECKLIST.md#imp-04a-iphone).
