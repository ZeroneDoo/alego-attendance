# Urutan pengembangan CRM

Phase 5.3A mencakup backend saja. Fase berikutnya belum dimulai.

| Fase | Dependensi dan keluaran | Kriteria penerimaan utama |
|---|---|---|
| 5.1 Pelanggan dan kategori | Tabel, detail, duplikasi, arsip, logo privat dan kategori dinamis tersedia dalam kode | Migrasi development selesai. Activity langsung pada Customer menunggu 5.4 |
| 5.2 Target dan anggota | 5.1 untuk tautan opsional. Petakan data dan rute lama, gunakan assignment, arsip dan revisi | Pembuat Employee otomatis anggota, lintas divisi, isolasi nonanggota, tanpa kehilangan riwayat |
| 5.3 Task, Subtask dan label | Backend 5.3A tersedia, antarmuka dan BFF menunggu 5.3B | Pembuatan bukti belum tersedia. Tugas utama tidak dapat diselesaikan tanpa Activity sah |
| 5.4 Activity dan lampiran | 5.3. Integrasi bukti, timeline Customer dan berkas privat | Aktifkan penyelesaian setelah uji Activity sebelum/sesudah anak terakhir, Activity Target tanpa Task, hak unduh, rollback dan perubahan bukti. Rilis 5.3–5.4 bersama bila perlu |
| 5.5 List, Kanban dan drag-and-drop | 5.4 dan persetujuan dependensi dnd-kit | Dua anggota memindah kartu bersamaan, konflik 409, rollback, grup kosong, keyboard, sentuh dan dropdown tanpa perubahan hierarki |
| 5.6 Dashboard dan monitoring CRM | 5.4–5.5 dan indikator disepakati | Samakan angka dengan detail, termasuk Target kosong dan arsip. Operator tetap tanpa akses CRM |
| 5.7 Ekspor Excel dan PDF | 5.6 dan persetujuan kolom | Filter serta hak akses sama dengan tampilan. Uji data privat dan teks yang dapat dibaca sebagai formula |
| 5.8 QA integrasi terarah | 5.1–5.7 | Uji empat role, konkurensi MySQL terisolasi, pemetaan legacy, progres, audit, cache, berkas dan ekspor |

Migrasi development 5.2 selesai. Migrasi 5.3A belum diterapkan ke development.
