# Audit UI-S1 sampai UI-S4.1

[Pedoman kanonis](../DESIGN_SYSTEM.md), [checkpoint](../PROGRESS.md) dan [konfigurasi](../../frontend_v2/components.json) menjadi acuan. S2 merujuk kelompok registry yang diperiksa di UI-S2.1, S3 overlay, S4 tabel UI-S4.1. S1 fondasi tema dan form. Ini asal acuan terdokumentasi, bukan pembuktian kesamaan byte dengan registry. Paket berarti dependensi langsung. Lokal adalah adaptor atau komponen aplikasi. Gap berarti tak ditemukan primitif terpusat sejenis di components/ui atau components/shared saat audit.

Hitungan adalah jumlah berkas produksi frontend_v2 terlacak yang memiliki impor literal langsung unik per berkas tujuan, termasuk pembungkus. Tidak menghitung pemakaian runtime, ekspor tak langsung atau tes. Nol berarti tidak terdeteksi konsumen langsung. Kolom kesempatan menyarankan konteks pekerjaan, bukan urutan fase.

| Komponen | Sumber | Asal | Impor | Migrasi | Perilaku lama, sasaran dan risiko | Kesempatan |
|---|---|---|---:|---|---|---|
| Button | [button](../../frontend_v2/components/ui/button.tsx) | S2 | 48 | Dipakai | CVA/Slot, pertahankan default type dan loading | Modul |
| Input | [input](../../frontend_v2/components/ui/input.tsx) | S2 | 12 | Dipakai | Native terbungkus, jaga ref dan validasi | Modul |
| Textarea | [textarea](../../frontend_v2/components/ui/textarea.tsx) | S2 | 7 | Dipakai | Pertahankan teks biasa, pisahkan editor | Modul |
| Field | [field](../../frontend_v2/components/ui/field.tsx) | S2 | 1 | Dipakai | Komposisi label, kaitkan error dengan kontrol | Modul |
| Label | [label](../../frontend_v2/components/ui/label.tsx) | S2 | 1 | Dipakai | Radix, cek htmlFor | Modul |
| Checkbox | [checkbox](../../frontend_v2/components/ui/checkbox.tsx) | S2 | 3 | Dipakai | Radix, cek indeterminate dan form | Modul |
| RadioGroup | [radio-group](../../frontend_v2/components/ui/radio-group.tsx) | S2 | 0 | Tersedia | Radix tersedia, uji keyboard sebelum adopsi | Modul |
| Switch | [switch](../../frontend_v2/components/ui/switch.tsx) | S2 | 1 | Dipakai | Radix, cek label dan state | Modul |
| Select | [select](../../frontend_v2/components/ui/select.tsx) | S2 | 0 | Tersedia | Radix komposit, jangan ubah kontrak event native | UI-S4.2 |
| NativeSelect | [native-select](../../frontend_v2/components/ui/native-select.tsx) | S2 | 9 | Dipakai | Pertahankan fallback beralasan dan ID numerik | UI-S4.2 |
| SearchInput | [SearchInput](../../frontend_v2/components/ui/SearchInput.tsx) | Lokal | 2 | Adaptasi | InputGroup, pertahankan aksi bersihkan dan fokus | Modul |
| InputGroup | [input-group](../../frontend_v2/components/ui/input-group.tsx) | S2 | 1 | Dipakai | Komposisi addon dan input | Modul |
| Dialog | [dialog](../../frontend_v2/components/ui/dialog.tsx) | S2 | 11 | Dipakai | Radix dan Motion, cek portal serta fokus | Overlay |
| FormDialog | [FormDialog](../../frontend_v2/components/ui/FormDialog.tsx) | Lokal | 1 | Adaptasi | Submit tertaut, cegah aksi ganda | Overlay |
| DetailDialog | [Modal](../../frontend_v2/components/ui/Modal.tsx) | Lokal | 21 | Adaptasi | DialogFrame, periksa proteksi draf | Overlay |
| AlertDialog | [alert-dialog](../../frontend_v2/components/ui/alert-dialog.tsx) | S3 | 1 | Dipakai | Radix, jaga fokus batal | Overlay |
| ConfirmDialog | [ConfirmDialog](../../frontend_v2/components/ui/ConfirmDialog.tsx) | Lokal | 8 | Adaptasi | Kunci konfirmasi saat pending | Overlay |
| Sheet | [sheet](../../frontend_v2/components/ui/sheet.tsx) | S3 | 2 | Dipakai | Radix, periksa stacking | Overlay |
| AppSheet | [AppSheet](../../frontend_v2/components/ui/AppSheet.tsx) | Lokal | 1 | Adaptasi | Fokus, Escape dan navigasi tugas | Overlay |
| ScrollArea | [scroll-area](../../frontend_v2/components/ui/scroll-area.tsx) | S3 | 1 | Dipakai | Radix, uji gulir sentuh | Modul |
| Popover | — | Gap | — | Belum bersama | Dua atribut popoverTarget, selaraskan pilihan desktop | Overlay |
| DropdownMenu | [dropdown-menu](../../frontend_v2/components/ui/dropdown-menu.tsx) | S4 | 1 | Dipakai | Menu tabel Radix, uji fokus saat membuka dialog | Overlay |
| Tooltip | — | Gap | — | Belum bersama | title dan hint lokal, sediakan alternatif sentuh | Overlay |
| Tabs | — | Gap | — | Belum bersama | Tombol TaskWorkspace, cek navigasi panah | Modul |
| Badge | — | Gap | — | Belum bersama | Kelas badge lokal, hindari status hanya warna | Modul |
| Avatar | — | Gap | — | Belum bersama | Avatar lokal dan avatar.ts, pertahankan inisial dan cache gagal | Modul |
| Card | — | Gap | — | Belum bersama | Kartu bisnis lokal, evaluasi kesepadanan sebelum migrasi | Modul |
| Skeleton | [Skeleton](../../frontend_v2/components/ui/Skeleton.tsx) | S4 | 33 | Dipakai | Skeleton dan LoadingRegion, jaga dimensi | Modul |
| Spinner | [spinner](../../frontend_v2/components/ui/spinner.tsx) | S2 | 2 | Dipakai | Lucide, jaga nama aksesibel saat loading | Modul |
| Table | [table](../../frontend_v2/components/ui/table.tsx) | S4 | 1 | Dipakai | HTML terbungkus, pertahankan matriks khusus | Daftar |
| DataTable | [data-table](../../frontend_v2/components/shared/data-table/data-table.tsx) | Lokal | 3 | Adaptasi | TanStack Table, jaga sort dan paginasi server | Daftar |
| Pagination | [pagination](../../frontend_v2/components/ui/pagination.tsx) | S4 | 1 | Dipakai | Halaman dan gulir progresif | Daftar |
| Calendar | — | Gap | — | Belum bersama | Pertahankan kalender absensi khusus | UI-S4.2 |
| DatePicker | — | Gap | — | Belum bersama | Tanggal native, jaga WIB tanpa geser hari | UI-S4.2 |
| BottomSheet | — | Gap | — | Belum bersama | Sheet terpasang, pola pemilih bawah belum terpusat | Overlay |
| Combobox | — | Gap | — | Belum bersama | Pencarian responsif dengan satu sumber state | UI-S4.2 |
| MultiSelect | — | Gap | — | Belum bersama | Pilihan anggota dan label lokal | UI-S4.2 |
| ActionMenu | — | Gap | — | Belum bersama | Aksi desktop dan seluler perlu adaptor bersama | UI-S4.2 |
| Toolbar | — | Gap | — | Belum bersama | Filter per halaman, pertahankan query key | UI-S4.2 |
| Toast/Sonner | [sonner](../../frontend_v2/package.json) | Paket | 13 | Adaptasi | Feedback sementara, bukan inbox | Modul |
| Charts | [recharts](../../frontend_v2/package.json) | Paket | 1 | Adaptasi | Trend memakai Recharts, Chart resmi bersama belum tampak | Modul |
| Sidebar | [sidebar](../../frontend_v2/components/layout/sidebar.tsx) | Lokal | 1 | Adaptasi | Menu berdasar peran, jaga izin server | Modul |
| Navigasi-seluler | [admin-layout](../../frontend_v2/components/layout/admin-layout.tsx) | Lokal | 1 | Adaptasi | Drawer native mengikuti breakpoint | Overlay |
| Editor | — | Gap | — | Belum bersama | Rich text bersama laporan, tugas dan aktivitas | Modul |

## Fakta statis

- Pencarian literal pada TS, TSX dan MJS aplikasi termasuk primitif menemukan 99 tag button, 52 input, 28 select, 8 textarea, 15 table dan satu dialog native. Ada 18 type=date dan empat type=checkbox. Angka ini bukan jumlah cacat. Pertahankan input berkas, kamera, kontrol aksesibilitas dan fallback yang beralasan.
- [TaskRows](../../frontend_v2/features/target/presentation/TaskRows.tsx) masih memakai select, t.code dalam label dan ClipboardClock dengan teks Perlu Aktivitas. Gunakan ClipboardAlert ambar dengan tooltip sentuh, CircleAlert pada penerima nonaktif. [TargetViews](../../frontend_v2/features/target/presentation/TargetViews.tsx) menampilkan row.code. Pertahankan state lintas List dan Board serta sensor [BoardDrag](../../frontend_v2/features/target/presentation/BoardDrag.tsx) untuk mouse, sentuh dan keyboard.
- [Breadcrumb](../../frontend_v2/components/layout/Breadcrumb.tsx) sudah menyediakan h1 dan aria-current. Tujuh tag h1 literal termasuk halaman login, sandi, akses ditolak dan placeholder. Jangan menyimpulkan judul ganda dari hitungan. Verifikasi AccountsPage lama hanya bila kembali digunakan. [CSS](../../frontend_v2/app/globals.css) dan komponen button tetap acuan emerald. AdminAttendancePage memuat utilitas warna langsung, AttendanceCapture memakai rounded-xl dan halaman memakai variasi p-4, sm:p-panel. Cocokkan secara lokal dengan token tanpa mengganti semua variasi. TaskWorkspace membedakan skeleton Board dan blok daftar, kesesuaian ukuran perlu uji.
- Pertahankan AppSheet 60/40 dan tab seluler layar penuh, Task Drawer, kalender dan matriks khusus, interaksi Motion dengan reduced motion, Lucide serta fokus terlihat. Untuk pemilih baru gunakan Popover sederhana atau Dialog kompleks desktop, Bottom Sheet seluler. Periksa registry resmi bila kurang. Jangan inisialisasi ulang atau menimpa penyesuaian.

## Regresi Safari dan iOS · GAP-UI-01 · Verifikasi rilis fisik tertunda

Fakta UI-HF-01 pada [dialog.tsx](../../frontend_v2/components/ui/dialog.tsx) menunjukkan portal bawaan, penutupan drawer navigasi ketika mengambil fokus, dan guard pemicu. Radix mengelola fokus dan dismissal, Motion fade pada Dialog. CSS mengatur overflow main dan tinggi dinamis, safe area serta fallback. Risiko sisa berupa urutan lapisan, pointer atau kunci gulir tertahan, pemicu terlepas dan footer tertutup keyboard. [Uji Chrome IMP-04A](../PROGRESS.md#imp-04a) mengonfirmasi masalah fokus saat aktivasi tanpa fokus. Penyebab klik macet pada Safari belum diketahui. P1 investigasi, P0 jika hambatan interaksi terkonfirmasi.

- [ ] Safari macOS dan iOS, ulangi [12 alur](QA_CHECKLIST.md) termasuk drawer → form, Sheet → Activity → pilihan, detail → media dan AlertDialog.
- [ ] Uji klik atau tap, ketik, zoom, checkbox, switch, dropdown dalam Dialog dan Sheet, drag sentuh, batal, X, Escape, klik luar sesuai aturan, simpan gagal dan sukses serta buka ulang.
- [ ] Periksa elemen penerima pointer, tumpukan portal, inert, aria-hidden dan scroll lock setelah penutupan berturut-turut. Fokus kembali ke pemicu terhubung tanpa membuka latar lebih awal. Jangan menonaktifkan proteksi global.
- [ ] Uji keyboard virtual, lanskap, viewport dinamis, safe area dan gulir isi dengan header serta footer tetap. Periksa Tab, Shift+Tab, reduced motion, pengaman draf dan submit tunggal.

## Inventaris IMP-04A

| Komponen | Bukti Chrome | Sisa QA |
|---|---|---|
| DialogFrame / DialogContent, Motion | Form asli Employee, Divisi, Customer dan Target. X, input dan pemicu kembali, termasuk simulasi drawer navigasi native | Keyboard, zoom dan safe area Safari |
| AppSheet / ScrollArea / FormDialog | Komposisi perwakilan drawer, Select Radix berportal, gulir, validasi, Batal, Escape, submit FormData. ActivityForm asli mode create global dengan NativeSelect dan mutasi sintetis | Data tugas terautentikasi, composer inline dan picker Target |
| Modal / ConfirmDialog / ImagePreviewDialog | Modal bertingkat dengan konfirmasi dan gambar data URI sintetis | Halaman detail Absensi dan Laporan Harian terautentikasi, URL privat |

Radix tetap mengelola portal, focus trap, aria-hidden, pointer dan scroll lock. Pemeriksaan akhir fixture mencakup dialog tersisa, pointer body, inert, aria-hidden root dan data-scroll-locked. Tidak ada perubahan CSS, stacking, Motion atau izin. Tidak ada komponen bersama popover.tsx pada inventaris ini.

## Delta IMP-04A.1

[Hasil empat konfigurasi](../PROGRESS.md#imp-04a1) memperluas fixture sebelumnya dengan TaskDrawer dan Menu asli. Jalur native dan pemulihan fokus anak diperbaiki di Topbar, AdminLayout dan dialog.tsx. Tidak mengubah z-index, portal, trap, aria-hidden, tema atau dependency aplikasi. Safari fisik tetap pada QA rilis.
