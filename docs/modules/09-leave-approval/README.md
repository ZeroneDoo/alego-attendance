# MOD-09 · Izin dan persetujuan

APPROVED · PARTIAL · NOT_VERIFIED

Kelola Izin, Sakit dan Cuti sehari penuh tanpa kuota tahunan, setengah hari, WhatsApp atau email.

## Target

- LEV-FR-001 — E mengajukan dengan alasan wajib dan lampiran opsional hingga tiga hari ke belakang. A memutus satu tingkat atau mencatat langsung atas nama E dengan status disetujui. Simpan riwayat keputusan.
- LEV-BR-001 — Catatan persetujuan opsional. Penolakan dan pembatalan A wajib beralasan. Cegah tumpang tindih dan hitung hari kerja aktual. Persetujuan menghapus kewajiban yang berlaku dan harus dibatalkan sebelum absensi.

## Alur dan akses

```mermaid
stateDiagram-v2
  [*] --> Pending: E mengajukan
  Pending --> Cancelled: E membatalkan
  Pending --> Approved: A menyetujui
  Pending --> Rejected: A menolak
  [*] --> Approved: A mencatat langsung
  Approved --> Cancelled: A membatalkan
```

| Aktor | Aksi dan cakupan |
|---|---|
| E | Ajukan dan batalkan Pending sendiri |
| A | Putuskan, catat dan batalkan Approved perusahaan |
| SA | Pantau |
| O | Tanpa akses operasional |

## Data dan antarmuka

Form jenis, rentang, alasan dan lampiran. Tampilkan status dan badge jumlah tertunda. Notifikasi internal pengajuan baru untuk A, keputusan setuju atau tolak untuk E.

## Implementasi dan kontrak saat audit

ManageLeave mengecualikan hari nonkerja dan menyimpan alasan pembatalan. Rute tulis hanya A dan SA. [Rute Laravel](../../../backend/routes/api.php) · GET leaves, POST leaves, PUT leaves/{id}, POST leaves/{id}/cancel

Dependensi · MOD-02, MOD-06, MOD-07, MOD-10. [Aturan bersama](../../shared/BUSINESS_RULES.md)

## Selisih dan keputusan terbuka

[GAP-09](../../development/IMPLEMENTATION_GAPS.md) · Sediakan pengajuan E, keputusan A, batas retroaktif, status serta notifikasi. Hapus akses tulis SA.

Bagaimana menangani pengajuan mundur ketika absensi sudah tercatat?

## Penerimaan dan kasus batas

LEV-TC-001 menguji LEV-FR-001 dan LEV-BR-001. Uji mundur tiga dan empat hari, rentang melewati libur dan benturan permintaan. Tolak pembatalan Approved oleh E serta absensi sebelum izin dibatalkan.

Dokumen izin mengikuti [retensi privat](../../shared/FILE_STORAGE.md). Operator tidak mendapat hak melihat dokumen medis lewat pemeliharaan.
