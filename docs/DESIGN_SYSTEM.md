# Alego — Frontend Design System & UI/UX Guidelines

## 4.7C.2 · Monitoring Operator

Gunakan shell putih, kanvas netral, StatCard dan Grid dari dashboard UI-R2. Empat KPI di desktop, dua kolom pada ponsel. Grafik dan panel pendamping memakai rasio 2:1 sebelum ditumpuk di layar kecil. Pertahankan akses tabel endpoint lewat gulir lokal. Anomali memakai Modal dengan ikon dan detail hanya-baca. Audit terbaru mengarah ke Audit Trail yang sudah ada.

Recharts memakai biru dan zamrud untuk trafik, ungu untuk latensi, kuning tua dan merah untuk 4xx/5xx. Label, tooltip dan tabel pembaca layar menyertai grafik. Rentang hari ini per jam, 7 dan 30 hari per tanggal WIB. Jeda tanpa sampel tetap kosong. Nilai tidak tersedia memakai tanda pisah. p95 merupakan estimasi batas atas histogram dan nilai di atas 10.000 ms tidak diplot. Status kesehatan ditampilkan sebagai teks dan warna, abu-abu jika bukti belum tersedia.

Saat pembaruan 30 detik, pertahankan isi, hindari animasi grafik berulang dan tampilkan peringatan jika data lama masih dipakai. Hanya pemuatan awal per kunci yang menggunakan skeleton. [Tampilan uji Operator](design/screenshots/phase-4.7c2/).

## 4.7B.2.3 · Pengelolaan karyawan terpadu

Gunakan modal Employee untuk identitas Google, peran, status dan profil. Admin hanya melihat pilihan Employee. Konfirmasi perubahan email dalam modal. Hilangkan menu Manajemen Akun dan dialog penyerahan sandi. Akses perubahan sandi Super Admin melalui menu akun.

> Catatan versi terdahulu yang bertentangan dengan kebijakan di atas sudah tidak berlaku.

## Hybrid 4722

Hybrid mempertahankan panel UI-R4. Google menjadi aksi utama dan tombol Masuk sebagai Super Admin membuka formulir Credentials. Tersedia navigasi kembali. Halaman /password menggantikan shell selama pembatasan sesi dengan tiga input, tombol visibilitas, status validasi dan keluar. Manajemen Akun menampilkan status Credentials atau tautan Google, waktu login dan konfirmasi transisi. Dialog penyerahan satu kali menggunakan Modal bersama. Jangan menyalin rahasia ke notifikasi, cache, penyimpanan browser atau screenshot. [Contoh aman](design/screenshots/phase-4.7b-hybrid/).

## Phase 4.7B · Implementasi sebelum cutover

Pertahankan layout login UI-R4, branding Alego, fokus dan reduced motion. Mode credentials menampilkan password, dual menampilkan kedua cara masuk dan google hanya tombol Google beserta penjelasan bahwa akun harus terdaftar. Konfigurasi tidak sah menampilkan pesan aman. Tampilkan kondisi memuat, batal atau ditolak tanpa menyalin pesan OAuth mentah. Detail Manajemen Akun memisahkan status tautan Google, waktu login, aktivasi dan kesiapan profil. Ganti email dan reset tautan memakai dialog konfirmasi terpisah dengan peringatan pencabutan sesi. [Screenshot aplikasi sintetis](design/screenshots/phase-4.7b/) tidak mencakup halaman penyedia.

Bagian ini menggantikan uraian autentikasi lama yang bertentangan.

---

## Phase 4.7A · Implementasi akun dan profil

Manajemen Akun memakai panel, warna, modal, tombol, loading dan motion bersama. Tiga angka ringkasan mengikuti filter yang diizinkan. Bedakan aktivasi akun dari kelengkapan profil, gunakan aksi konfirmasi dan label aksesibel. Workspace Operator hanya menautkan Manajemen Akun. Form Employee memisahkan identitas baca-saja dan profil. Arsip dapat dipulihkan. Employee belum siap melihat pemberitahuan dengan Periksa status dan Keluar tanpa menu operasional. [Screenshot QA](design/screenshots/phase-4.7a/).

Bagian ini menggantikan keterangan sebelumnya yang bertentangan. Lihat [rencana ekstensi](EXTENSION_PLAN.md) untuk fase lanjutan.

---

## 1. Document Information

| Property | Value |
|---|---|
| Project | Alego Attendance & Work Management System |
| Version | 1.1.0 |
| Last Updated | 2026-12-17 |
| Scope | Frontend UI/UX |
| Active Application | frontend_v2/ |
| Status | UI-R4 · Application Consistency |
| Design Strategy | UI-R1 and existing workflows |

## 2. Purpose

This document defines the visual design, component styling, interaction patterns, and user experience guidelines for the Alego frontend application.

The primary objective is to maintain visual consistency throughout incremental development.

New features must feel like a natural extension of the existing application rather than independently designed pages.

This document applies to all frontend modules and all supported user roles.

## 3. Core Design Principles

### 3.1 UI-R1 and existing workflows

Use [dashboard-rebuild-01](design/references/dashboard-rebuild-01.png) and [dashboard-rebuild-02](design/references/dashboard-rebuild-02.png) for density, spacing, compact KPI hierarchy and white surfaces. Keep Alego branding, emerald actions and real operational data. Employee and Division define form, table and dialog structure.

Before designing a new page or component:

1. Inspect existing pages.
2. Inspect shared UI components.
3. Inspect existing layouts.
4. Inspect global styles and theme configuration.
5. Identify existing visual patterns.
6. Reuse existing patterns whenever possible.

Do not redesign working interfaces without explicit approval.

### 3.2 Visual Consistency

Maintain consistent:

- Color usage.
- Typography.
- Font weights.
- Spacing.
- Border radius.
- Borders and shadows.
- Iconography.
- Component dimensions.
- Page layouts.
- Navigation patterns.
- Interaction states.
- Responsive behavior.

### 3.3 Simplicity

The application should remain:

- Clean.
- Modern.
- Minimal.
- Professional.
- Easy to navigate.
- Easy to understand.
- Appropriate for daily operational use.

Avoid unnecessary decorative elements.

### 3.4 Functionality First

Every visual element should support a clear user objective.

Prioritize readability, usability, accessibility, and task completion over decorative complexity.

## 4. Existing Design References

Use these implementations for structure and interaction patterns:

- Employee Management.
- Division Management.
- Existing dashboard components.
- Existing application sidebar.
- Existing header and layout.
- Existing forms and modals.
- Existing shared UI components.

Inspect the actual implementation within:

- `frontend_v2/app/`
- `frontend_v2/components/layout/`
- `frontend_v2/components/shared/`
- `frontend_v2/components/ui/`
- `frontend_v2/features/employee/`
- `frontend_v2/features/division/`
- `frontend_v2/features/dashboard/`

Verify actual file paths before implementation.

## 5. Design Tokens

### 5.1 Token source

Use Tailwind v4 utilities from frontend_v2/app/globals.css. Keep the existing Arial, Helvetica, sans-serif body stack and Geist variables.

### 5.2 Primary color

Use primary #059669 for accents, primary-dark #047857 for hover and pale-green #ECFDF5 for soft fills. For small white button text use the darker shade at rest and emerald-800 on hover.

### 5.3 Neutral colors

Use background #F5F6F7, card #FFFFFF, border #E5E7EB, foreground #111827 and muted #64748B.

### 5.4 Semantic Colors

| Semantic | Color Family |
|---|---|
| Success | Emerald |
| Warning | Amber |
| Error | Red |
| Information | Blue |
| Neutral | Slate |

Semantic colors must represent actual states.

Do not use color as the only indicator of status.

### 5.5 Color Restrictions

- Do not introduce unrelated primary colors.
- Do not assign arbitrary colors to individual modules.
- Do not use different primary colors for different roles.
- Avoid excessive gradients.
- Avoid excessive decorative backgrounds.
- Preserve existing theme behavior.

## 6. Typography

Reuse the font family configured in the existing application.

Do not introduce additional fonts without approval.

Use page-title (26–28px), text-section (17px) and text-kpi (32px) with semibold weight. Body text uses 14px, labels use text-label (13px medium), and supporting text and table headings use 12px. Use tabular figures for numeric comparisons.

## 7. Spacing and Layout

Use the Tailwind spacing scale with 16–20px grid gaps, 20–24px card padding and 40px controls. Shell gutters grow from 12px to 20px and 24px. Keep one scrolling content area and let dialogs scroll independently.

Maintain consistent spacing between:

- Page sections.
- Summary cards.
- Form fields.
- Labels and inputs.
- Table controls.
- Modal content.
- Buttons and icons.

Prefer existing spacing patterns over arbitrary pixel values.

Do not introduce a separate layout system for each module.

## 8. Border Radius, Borders, and Shadows

Use rounded-control (10px) for fields and buttons, rounded-card (16px) for panels, rounded-modal (20px) for dialogs and rounded-full for compact badges.

Use subtle borders and restrained shadows.

Avoid excessive elevation, thick borders, or inconsistent corner radius.

## 9. Application Layout

Reuse the existing application shell.

The application shell may contain:

- Sidebar.
- Header.
- Navigation.
- Main content area.
- User profile controls.
- Mobile navigation.

All authenticated roles must use a consistent visual language.

Role-specific layouts should differ only where required by functionality or permissions.

Do not create entirely different application shells for Super Admin, Admin, and Employee unless explicitly approved.

## 10. Standard Page Structure

A management page should generally contain:

1. Page header.
2. Page title and supporting description.
3. Primary action when applicable.
4. Summary information when applicable.
5. Search and filtering controls.
6. Main content.
7. Pagination when applicable.

Do not add sections that do not provide useful information.

Reuse the page structure already implemented in Employee and Division Management.

## 11. Shared Components

UI-R1 uses Button and its primary/secondary classes, field on native input, textarea and select elements, panel for cards, badge for text status and page-title for headings. StatCard uses a semantic icon container. Keep table headings compact on neutral surfaces, stack narrow rows and retain existing pagination or infinite scrolling. Pagination uses labelled secondary buttons and disables unavailable actions. Skeleton is reserved for initial loading. Keep content mounted during refetch.

Use Modal for standard details and confirmations. DialogFrame supports feature forms with their own headers. Associate the visible title, label icon buttons, preserve native focus containment and return focus to the trigger. Escape and close controls respect pending operations. Block background scrolling and keep backdrop clicks non-dismissive for forms. The mobile navigation drawer also closes on backdrop click. Account disclosures close on Escape, focus leaving or outside pointer input.


Before creating a component, inspect existing shared components.

Prefer reuse for:

- Buttons.
- Inputs.
- Select controls.
- Textareas.
- Cards.
- Tables.
- Modals.
- Dropdown menus.
- Status indicators.
- Pagination.
- Search controls.
- Filters.
- Loading indicators.
- Empty states.
- Error states.
- Confirmation dialogs.
- Toast notifications.

If an existing component supports the required behavior, extend it only when necessary.

Do not create duplicate components with slightly different styling.

Keep feature-specific components within their feature directories.

Promote components to shared directories only when they have a genuine cross-feature purpose.

## 12. Buttons and Actions

### Primary Actions

Use the existing primary button style.

Examples:

- Tambah Karyawan.
- Tambah Divisi.
- Simpan.
- Check-in.
- Check-out.
- Kirim Laporan.

### Secondary Actions

Use existing secondary or outlined styles.

Examples:

- Filter.
- Batal.
- Kembali.
- Lihat Detail.
- Export.

### Destructive Actions

Use the existing destructive action style.

Examples:

- Hapus.
- Remove assignment.
- Deactivate account.

Destructive actions must provide appropriate confirmation.

Avoid multiple competing primary actions within the same section.

Buttons must provide clear disabled and loading states.

Prevent duplicate submissions.

## 13. Form Design

Reuse existing form patterns from Employee and Division Management.

Forms must provide:

- Clear labels.
- Required field indicators where appropriate.
- Consistent input dimensions.
- Consistent spacing.
- Appropriate placeholders.
- Field-level validation messages.
- Loading and submission states.
- Accessible focus indicators.

Use backend validation errors where available.

Do not rely solely on placeholder text as a label.

Do not clear user input unnecessarily when submission fails.

Use appropriate input types for dates, numbers, email, and passwords.

## 14. Data Tables

Use existing Employee and Division tables as visual references.

Maintain consistent:

- Table headers.
- Column alignment.
- Row spacing.
- Borders.
- Action icons.
- Search behavior.
- Filter behavior.
- Pagination.
- Empty states.
- Loading states.

Use appropriate alignment for numeric values.

Use existing detail, edit, and delete action patterns.

On smaller screens, preserve the existing responsive table or mobile card approach.

Do not introduce a new table library without approval.

## 15. Modals and Dialogs

Reuse existing modal patterns.

Maintain consistent:

- Modal header.
- Title.
- Supporting description.
- Content spacing.
- Footer actions.
- Close controls.
- Confirmation behavior.

Modals must support appropriate keyboard interaction and focus management.

Avoid nested modals unless necessary.

Use full pages instead of excessively complex modals when appropriate.

## 16. Cards and Summary Components

Summary cards must communicate meaningful information.

A typical summary card may contain:

- Label.
- Primary value.
- Supporting information.
- Relevant icon.
- Status or trend when real data is available.

Use consistent card dimensions within the same grid where appropriate.

Do not fabricate trends, percentages, or statistics.

Do not add decorative charts without a meaningful data source.

## 17. Iconography

Use the existing Lucide React icon library.

Maintain consistent icon size, stroke weight, and alignment.

Reuse established icon meanings.

| Action | Suggested Icon |
|---|---|
| Dashboard | LayoutDashboard |
| Employee | Users |
| Division | Network |
| Attendance | CalendarCheck |
| Daily Report | ClipboardList |
| Target | Target |
| Reporting | ChartNoAxesCombined |
| Add | Plus |
| Search | Search |
| Filter | Filter |
| Detail | Eye |
| Edit | Pencil or existing Edit2 |
| Delete | Trash2 |
| Export | Download |
| Logout | LogOut |

Existing icon selections take precedence.

Verify icon availability in the installed library version.

Do not introduce additional icon libraries without approval.

Icon-only actions must have accessible labels.

## 18. Status Indicators

Use consistent semantic status indicators.

### Account Status

- Aktif.
- Nonaktif.

### Attendance Status

- Hadir.
- Belum Check-out.
- Tidak Hadir, only when applicable under confirmed workday rules.
- Belum Ada Data, when attendance cannot yet be determined.

Do not introduce disciplinary attendance labels such as On Time, Late, Early Leave, or Normal.

### Daily Report Status

Use statuses derived from confirmed Daily Report business rules.

Do not invent submission statuses.

### Target Status

Represent target progress and period status separately when applicable.

Do not visually limit actual target achievement to 100%.

A progress bar may cap its visual fill at 100%, but the displayed achievement must remain accurate.

## 19. Role-Based Dashboard Design

### UI-R2 · 17 Desember 2026

Gunakan [referensi 01](design/references/dashboard-rebuild-01.png) untuk kepadatan kartu dan tabel, serta [referensi 02](design/references/dashboard-rebuild-02.png) untuk komposisi analitik dan indikator setengah lingkaran. [Screenshot UI-R2](design/screenshots/ui-r2/) menunjukkan hasil per peran.

- Heading menampilkan tanggal dari server dalam WIB. Gunakan empat StatCard putih dengan ikon berwarna lembut, angka tabular dan keterangan populasi. Kartu informasi tetap statis. Grid memakai jarak 16px dan dua kolom KPI di ponsel.
- Admin dan Super Admin memakai ManagementSummary. Total karyawan mencakup semua status. Ringkasan absensi memakai akun aktif. Grafik mingguan membandingkan masuk dan keluar, dengan tanda pisah untuk hari mendatang. Panel grafik dan distribusi berbanding 2:1 di desktop. Persentase memakai summary.submitted dibagi employees.total dari monitoring laporan. Tampilkan kelima status atau pesan kosong saat penyebut nol.
- Employee menampilkan profil ringkas, waktu hari ini, total bulanan, kalender dan riwayat pribadi. Gunakan actionFor dan reportLink untuk menautkan alur asli dengan batas waktu server.
- Preview menampilkan maksimal lima baris dan menumpuk label serta nilai pada ponsel. Waktu pengiriman memakai submitted_at dalam WIB. Daftar laporan diurutkan berdasarkan report_date lalu id menurun. Hindari klaim urutan jam kirim.
- Gunakan fade-up pada judul dan grafik, stagger 50ms pada kartu, panel dan baris, serta press pada tautan aksi. Pertahankan identitas komponen saat refetch. Gunakan Skeleton hanya saat belum ada data dan Failure untuk mencoba lagi per sumber.


### Super Admin Dashboard

Focus on global monitoring and management information.

Use existing summary card, chart, and table patterns.

### Admin Dashboard

Focus on operational monitoring and employee-related information.

Reuse Super Admin dashboard components where appropriate.

### Employee Dashboard

Focus on personal information and daily work actions.

Prioritize attendance actions, personal attendance information, Daily Report availability, and assigned targets according to confirmed requirements.

Employee-specific data must not expose other employees' private information.

### Shared Dashboard Rules

- Reuse existing role-specific dashboard components.
- Reuse summary card components.
- Maintain consistent spacing.
- Maintain consistent card styling.
- Use real data from existing APIs.
- Represent unavailable modules clearly.
- Do not fabricate production statistics.
- Do not redesign the dashboard shell unnecessarily.

## 20. Attendance Interface

### UI-R3 · Monitoring dan kalender

Gunakan Heading, StatCard dan Grid UI-R2 serta token panel, field dan badge UI-R1. MonitoringFilters menyatukan pemilih karyawan, tanggal WIB dan filter tambahan. Tampilkan jumlah filter tambahan aktif saat panel tertutup. Pertahankan tombol reset, halaman dan pilihan jumlah baris. Gunakan animasi collapse dan press dari usePatterns. Batasi stagger pada KPI hingga 250 ms. Jangan memberi animasi masuk pada setiap sel atau baris monitoring.

Matriks memiliki tujuh kolom hari. Hanya area matriks yang bergulir horizontal dan identitas tetap melekat di kiri. Tanggal terpilih menentukan empat KPI. Biru dengan ikon centang berarti selesai, amber dengan jam berarti belum check-out. Tampilkan waktu aktual. Bedakan tanpa catatan dengan tanda pisah dan hari mendatang dengan label atau tiga titik. Keduanya tidak menentukan pelanggaran.

Kalender personal memakai tiga KPI bulanan. Sel ringkas memiliki label tanggal, status dan ikon. Detail memakai Modal lebar dengan header berikon, identitas, durasi bila tersedia, waktu dan lokasi untuk kedua aksi serta dokumentasi terpisah. Gunakan dua kolom pada desktop, satu di ponsel. Baca alamat tersimpan atau koordinat. Muat foto privat secara lazy saat detail dibuka tanpa mengubah watermark.


### Administrative View

Use the existing administrative layout.

Support attendance monitoring through approved card, list, or table patterns.

Provide clear attendance states and appropriate filters.

### Employee View

Prioritize:

- Current attendance state.
- Check-in action.
- Check-out action.
- Attendance history.
- Monthly calendar.

Calendar cells must communicate attendance state clearly.

Do not use color alone to communicate attendance state.

Do not classify weekends, holidays, or future dates as absences without confirmed business rules.

### Camera and Location

Provide clear feedback for:

- Camera permission.
- Location permission.
- Photo capture.
- Location retrieval.
- Submission progress.
- Submission success.
- Submission failure.

Preserve the user's ability to retry failed operations safely.

## 21. Daily Report Interface

### UI-R3 · Laporan dan catatan

Gunakan enam StatCard untuk total dan lima status dari monitoring. Pertahankan label status, tanggal, batas WIB, nama, divisi, waktu kirim dan judul. Tombol detail berikon mata memiliki nama aksesibel. Tabel berubah menjadi daftar bertumpuk pada layar kecil.

Halaman Employee menempatkan formulir hari ini di samping riwayat pada desktop dan di atasnya pada ponsel. Gunakan field dengan label berikon, indikator kelayakan dan tombol simpan di bagian bawah. Pertahankan draf saat refetch dan status rekonsiliasi.

Modal detail menampilkan identitas, isi, waktu kirim, waktu pembaruan, batas saat dikirim dan catatan. Tampilkan nama dan peran penulis sesuai data, waktu dan isi teks biasa. Hanya penulis administratif yang melihat aksi edit dan hapus. Konfirmasi penghapusan memakai dialog terpisah. Periksa Escape, Tab dan pemulihan fokus dengan input keyboard dan mouse. [Contoh UI-R3](design/screenshots/ui-r3/).


Use consistent form and card styling.

Display report availability based on backend business rules.

Clearly communicate:

- Whether a report can be submitted.
- Whether a report can be edited.
- Whether attendance prerequisites have been satisfied.
- Whether the submission deadline has passed.

Do not rely solely on client-side time validation.

## 22. Target and Activity Interface

Use consistent target cards, progress indicators, and activity lists.

Clearly distinguish:

- Collective target value.
- Collective achievement.
- Personal contribution.
- Target period.
- Activity history.

Display actual achievement even when it exceeds 100%.

Do not introduce approval interfaces because activity approval is outside the confirmed MVP requirements.

## 23. Reporting Interface

Reuse existing search, filter, table, and summary components.

Maintain consistent placement for:

- Date range filters.
- Employee filters.
- Division filters.
- Export actions.

Clearly distinguish Excel and PDF export actions.

Provide loading and error feedback during report generation.

## 24. Responsive Design

Preserve the existing responsive design conventions.

Support:

- Mobile devices.
- Tablets.
- Desktop screens.

Reuse existing Tailwind breakpoints.

Avoid horizontal page overflow.

Ensure forms, tables, modals, navigation, and dashboard cards remain usable on smaller screens.

Employee attendance actions must remain accessible on mobile devices.

Do not introduce fixed dimensions that unnecessarily restrict responsive layouts.

## 25. Interaction States

Every data-driven interface must handle applicable states.

### Loading

Use existing loading indicators or skeleton patterns.

Avoid unnecessary layout shifts.

### Empty

Explain when no data is available.

Provide a relevant next action when appropriate.

### Error

Provide a clear, actionable error message.

Allow retry when appropriate.

### Success

Use existing notification and confirmation patterns.

### Disabled

Communicate why an action is unavailable when the reason is not obvious.

### Unavailable

Clearly identify features or data sources that are not implemented yet.

Do not represent unavailable data as zero.

## 26. Accessibility

Maintain accessible user interfaces.

- Provide sufficient text contrast.
- Preserve visible focus indicators.
- Use semantic HTML.
- Provide labels for form controls.
- Support keyboard navigation.
- Provide accessible names for icon-only controls.
- Do not communicate information through color alone.
- Preserve appropriate dialog focus behavior.
- Respect reduced-motion preferences where applicable.

Use WCAG 2.2 AA as the proposed accessibility target.

## 27. Animation and Transitions

Use motion/react through components/ui/motion.ts. Standard entry takes 250ms (range 200–300ms) with cubic-bezier(0.16, 1, 0.3, 1). Exit takes 170ms. Press scales to 0.96 and releases with spring stiffness 400, damping 26 and mass 0.8.

Apply fade or fadeUp on purposeful mounts. For stagger use the parent stagger props and item variants with a zero-based custom index. Delay is 50ms per item capped at 250ms. Keep keys stable across refetches, invalidation and ordinary renders. Prefer opacity and transforms. Reserve height animation for collapsible content.

Align dropdown origin to the edge nearest its trigger (top right for the account menu below its trigger). DialogFrame measures the focused trigger and reverses toward it on dismissal. Use centered scale and fade when unavailable. Respect prefers-reduced-motion, keep keyboard actions immediate and avoid rendering different markup based on browser preferences.

## 28. Language and Content

Preserve the existing application language conventions.

Use consistent terminology throughout the application.

Avoid mixing different labels for the same action or feature.

User-facing messages should be concise, understandable, and actionable.

Do not expose raw technical errors, stack traces, or sensitive backend details.

## 29. Design Restrictions

AI agents must not:

- Redesign the application without approval.
- Replace the existing design system.
- Introduce a new UI framework without approval.
- Introduce unrelated fonts.
- Introduce unrelated icon libraries.
- Change the primary color arbitrarily.
- Change global styling to accommodate one feature without impact analysis.
- Create inconsistent layouts for different roles.
- Duplicate existing shared components.
- Introduce unnecessary gradients or decorative effects.
- Remove existing responsive behavior.
- Remove existing accessibility behavior.
- Fabricate dashboard statistics.
- Introduce UI features that conflict with confirmed business requirements.

## 30. Design Audit Workflow

Before implementing new frontend functionality:

1. Read this document.
2. Inspect global styles and theme configuration.
3. Inspect existing layout components.
4. Inspect shared UI components.
5. Inspect Employee and Division Management.
6. Inspect relevant existing feature components.
7. Identify verified design tokens.
8. Identify reusable components.
9. Identify established responsive patterns.
10. Identify inconsistencies without automatically modifying them.
11. Prepare a UI implementation plan.
12. Implement only the approved scope.

## 31. Design Token Verification

Verify shared tokens against sections 5–8 and app/globals.css. The shell in components/layout uses a 240px sidebar (80px collapsed), a 64px topbar and a drawer below lg. Notifications use Sonner and loading states use components/ui/Skeleton.tsx. [UI-R1 captures](design/screenshots/ui-r1/) show isolated loading failures without an authenticated BFF.

## 32. Frontend Design Definition of Done

A frontend task is visually complete when:

- Existing design conventions are preserved.
- Existing shared components are reused where appropriate.
- Visual styling is consistent with existing pages.
- Role-specific requirements are satisfied.
- Responsive behavior is preserved.
- Applicable interaction states are implemented.
- Accessibility requirements are considered.
- Real data is used where available.
- No unrelated visual regression has been introduced.
- Relevant design changes are documented.
- Unverified visual behavior is reported.

## 33. Design Change Management

Minor feature-specific adjustments may be implemented within the approved task scope.

Changes affecting global colors, typography, shared components, application layouts, navigation, or design tokens require impact analysis and explicit approval.

When an approved design change is made, update this document accordingly.

## 34. Related Documents

- AGENTS.md
- frontend_v2/AGENTS.md
- docs/PRD.md
- docs/ARCHITECTURE.md
- docs/API.md
- docs/PROGRESS.md

The PRD defines product behavior.

The Design System defines visual and interaction consistency.

Neither document overrides confirmed security or authorization requirements.

## Existing Visual Reference and Design Preservation

### Visual Direction

Alego follows a modern minimalist SaaS operational dashboard design.

Its existing visual identity is characterized by:

- White sidebar and topbar.
- Light neutral canvas.
- Emerald primary accent.
- White content surfaces.
- Rounded panels.
- Subtle borders and shadows.
- Compact typography.
- Outline iconography.
- Clear information hierarchy.
- Restrained semantic status indicators.

Follow section 3.1 for UI-R1 visual references.

Exact design tokens must be verified against the source code.

### Application Shell Preservation

Preserve the existing:

- Collapsible sidebar.
- Separate topbar.
- Neutral main content canvas.
- Sidebar navigation groups.
- Active navigation indicator.
- User profile area.
- Responsive navigation behavior.

Do not replace the application shell with a generic dashboard layout.

All supported roles must share the same visual language.

### Established Page Patterns

Use the following existing page patterns when implementing new features.

#### Management Page Pattern

Reference: Employee and Division Management.

- Breadcrumb where applicable.
- Page title and supporting description.
- Leading feature icon.
- Primary action aligned to the right.
- Grouped search and filter panel.
- Expandable filters where appropriate.
- White content surface.
- Compact data table.
- Consistent row actions.
- Data count and pagination feedback.

#### Dashboard Page Pattern

Reference: Existing Dashboard.

- Page title and description.
- Relevant page actions.
- Summary card grid.
- Featured green summary card where appropriate.
- Analytics and monitoring panels.
- Consistent card alignment.
- Meaningful operational information.

Do not add charts or statistics without a real data source.

#### Calendar and Monitoring Page Pattern

Reference: Existing Attendance pages.

- Page title and description.
- Period selector.
- Relevant primary action.
- Summary cards.
- Calendar or employee attendance matrix.
- Compact status indicators.
- Clear date and time information.
- Responsive behavior.

Calendar styling must not imply confirmed workday or holiday rules when those rules remain unresolved.

### Modal Pattern

Reference: Existing Employee and Division form modals.

Preserve:

- Centered white modal surface.
- Existing backdrop dimming and blur.
- Rounded modal corners.
- Header icon with soft accent background.
- Clear modal title.
- Close action.
- Consistent form labels.
- Soft neutral input backgrounds.
- Leading input icons where appropriate.
- Section headings and separators.
- Responsive one-column or two-column form layouts.
- Existing toggle styling.
- Right-aligned secondary and primary footer actions.

Reuse existing modal and form components before introducing new implementations.

### Intentional Visual Exceptions

The following existing visual treatments are intentional and must not be removed solely because an Anti-Slop skill discourages similar patterns:

- Emerald highlights on summary cards.
- Dimmed modal backdrop.
- Rounded content panels.
- Soft icon backgrounds.
- Compact semantic badges.
- Subtle calendar cell patterns.

These treatments must remain restrained and consistent with their existing usage.

Do not expand them into excessive gradients, glassmorphism, decorative effects, or unnecessary visual complexity.

### Visual Reference vs Business Requirements

Existing screenshots establish visual references, not business requirements.

Do not assume that displayed mock statistics, placeholder user profiles, attendance classifications, leave statuses, holiday indicators, navigation items, or example target data are approved functionality.

All functional behavior must follow confirmed requirements in PRD.md.

### Anti-Slop Skill Integration

Apply the installed Anti-Slop AI skill to improve implementation quality while preserving the existing visual identity.

The skill must not trigger an unsolicited redesign.

When skill recommendations conflict with intentional existing design patterns, preserve the existing pattern and report the conflict.

### Visual Regression Review

Before completing frontend changes:

- Compare the implementation against existing reference pages.
- Verify application shell consistency.
- Verify typography, spacing, colors, borders, and component styling.
- Verify desktop and mobile layouts.
- Verify interaction states.
- Verify that unrelated pages have not changed.
- Verify that no unsupported business functionality has been introduced.

Capture before-and-after screenshots when browser automation is available.

Report visual checks that cannot be performed.
## Loading dan identitas Alego · Phase 4.2

Gunakan Skeleton dari components/ui/Skeleton.tsx untuk fitur baru termasuk Daily Report. LoadingRegion memberikan pengumuman status berbahasa Indonesia, menyembunyikan bentuk dari pembaca layar dan menandai area sibuk. Gunakan LoadingRows atau TableSkeleton untuk daftar. Pertahankan dimensi konten, motion-safe:animate-pulse dan palet yang ada.

Tampilkan skeleton hanya saat pengambilan awal aktif tanpa data. Pertahankan data saat refetch, indikator tombol saat mutasi dan pesan kosong, gagal, akses ditolak atau koneksi terputus secara terpisah. Shell akun tidak menampilkan identitas atau menu sebelum verifikasi. Brand memakai /imgs/icon.png dengan ukuran tetap dan object-contain.

## Laporan harian Employee

Gunakan shell Alego, status berlabel, tanggal dan jam WIB, kontrol ringkas dan Skeleton saat belum ada data. Pertahankan konten saat refetch. Modal native bersama mengembalikan fokus ke pemicu dan dapat ditutup dengan Escape. Judul, deskripsi dan catatan ditampilkan sebagai teks dengan pembungkusan kata panjang. Catatan ditampilkan hanya baca untuk Employee.

### Laporan harian · 4.6–4.7

Monitoring laporan dan dashboard manajemen berbagi ReportSummary dengan enam kartu berlabel. Tabel beralih ke baris bertumpuk di layar kecil. Detail berbagi modal dan catatan teks biasa. Hanya penulis administratif yang mendapat tombol ubah dan hapus. Skeleton hanya saat data awal belum tersedia.

### Detail dan ringkasan operasional

Detail absensi dan laporan memakai pola Master Data dengan ikon emerald, judul bagian hijau, informasi berlatar slate lembut dan footer Tutup. Ringkasan memakai ikon dan label teks. Biru menandai absensi selesai, amber menandai tindakan yang belum dilakukan. Dashboard manajemen menampilkan tabel ringkas tanpa tombol pantau terpisah.

## UI-R4 · Konsistensi dan aksesibilitas

- Login memakai Brand dan form berlabel dengan autocomplete, tombol tampilkan kata sandi dan status proses. Jangan tampilkan statistik contoh atau tautan tanpa tujuan.
- Settings menggunakan Heading, panel dan field waktu. Visibilitas pengaturan mengikuti izin Super Admin. Halaman tertunda dan akses ditolak tetap mengikuti navigation.ts.
- Pertahankan struktur Employee dan Division, termasuk pemuatan bertahap. Gunakan page-title, panel, field, badge, tombol primary dan secondary, serta ikon aksi konsisten. Tampilkan identitas yang tersedia dan avatar inisial dalam detail karyawan.
- Terapkan fade-up sekali pada header, collapse pada filter dan press pada aksi. Jangan animasikan ulang daftar saat refetch. Gunakan preferensi reduced motion dari usePatterns.
- DialogFrame menangani Escape pada dialog aktif sebelum aksi bawaan Chrome. Hormati kondisi busy, komposisi teks dan tombol yang ditahan. Backdrop formulir tidak menutup dialog. Saat konfirmasi dibatalkan, pertahankan detail, kunci gulir dan kembalikan fokus ke pemicu.
- [Screenshot UI-R4](design/screenshots/ui-r4/) memakai data QA sintetis.

## 4.7D.2 — Tab absensi

Gunakan tab berbasis peran di halaman Absensi. Modal izin memakai dialog bersama, EmployeePicker dan pratinjau WIB dari server. Izin memakai FileClock amber, Sakit HeartPulse rose dan Cuti CalendarDays violet. Matriks menampilkan label serta ikon Masuk hijau, Keluar biru, Belum check-in slate dan Hari libur abu-abu. Detail pribadi menyajikan tanggal efektif dan riwayat. Lampiran hanya diunduh melalui BFF saat diminta.

### Breadcrumb halaman terautentikasi

Gunakan Breadcrumb dari components/layout/Breadcrumb.tsx di baris aksi halaman. Gunakan ikon Lucide 17 px, teks 14 px, pemisah ChevronRight, induk redup dan h1 semibold dengan aria-current="page". Biarkan segmen membungkus dan aksi rata kanan. Hindari panel tambahan, judul ganda dan deskripsi pengantar. Gunakan nama entitas dari data halaman dan tautkan hanya induk yang tersedia untuk peran aktif. Pertahankan tanggal, tenggat, status dan judul bagian.

### Catatan laporan harian

Pisahkan isi laporan dari bagian Catatan admin dengan ikon MessageSquareText. Formulir admin memakai bg-slate-100, border-slate-200, rounded-control dan p-4. Hubungkan label semibold berikon MessageSquarePlus dengan textarea putih min-h-28, tepi slate dan fokus emerald. Gunakan ikon Send untuk menambah catatan, aksi edit dan batal yang konsisten, serta status proses yang jelas. Karyawan hanya membaca catatan.

## UI-S1 — Fondasi shadcn/ui

Konfigurasi manual new-york untuk Tailwind 4 dan React 19. Dialog memakai @radix-ui/react-dialog 1.3.8, utilitas cn memakai clsx 2.1.1 dan tailwind-merge 3.7.3. Pertahankan tema terang, emerald, Lucide, Motion dan Button lama. Gunakan bg-muted-surface untuk latar netral agar text-muted lama tetap terbaca.

FormDialog menjadi acuan buat/edit Aktivitas. Tempatkan bidang di badan yang bergulir, judul dan X di header, Batal dan Simpan di footer tetap. Hubungkan submit dengan ID formulir. Portal harus berada dalam dialog native aktif saat drawer terbuka. Uji fokus, Escape, validasi dan area aman ponsel setiap migrasi.

| Klasifikasi | Inventaris dan pertimbangan |
| --- | --- |
| Siap migrasi | Skeleton, Input dan Select sederhana dengan atribut native dan label lama. |
| Perlu wrapper | Button (varian dan Motion), Table, Failure, Modal, DialogFrame dan konfirmasi (asal animasi dan fokus). Termasuk dialog Employee, Division, kalender, izin, koreksi, catatan laporan, pelanggan, Target, Task, Audit Trail dan hapus Aktivitas. |
| Pertahankan | EmployeePicker, pengambilan foto absensi, ReportDetail, pemilih lampiran privat, drawer Task, Board/List dan editor Aktivitas inline. Pertahankan logika bisnis serta pengelolaan state. |

Urutan usulan, belum diimplementasikan. UI-S2 mencakup kontrol formulir dan tombol. UI-S3 menyiapkan adaptor dialog dan konfirmasi. UI-S4 memigrasikan Employee dan Division. UI-S5 mencakup absensi, izin, koreksi, laporan dan pengaturan. UI-S6 mencakup filter dan overlay CRM. UI-S7 mencakup monitoring, Audit Trail, pemeriksaan aksesibilitas dan penghapusan adaptor yang sudah tidak dipakai.

## UI-S2 — Kontrol formulir dan tombol

Adaptasi shadcn berbasis HTML native, cn dan token UI-S1. Tidak ada dependensi baru. Ref React 19, name, defaultValue, value dan onChange tetap diteruskan ke elemen asli.

- Button menerima variant default/primary, secondary, outline, ghost, destructive atau link dan size sm, default, lg, icon atau icon-sm. Ukuran ikon membutuhkan aria-label. Tipe awal button, gunakan type="submit" untuk menyimpan. loading menonaktifkan tombol, mempertahankan nama dan menampilkan Spinner. Ekspor primary/secondary tetap tersedia untuk Motion.
- Input dan Select memakai tinggi 40 px atau compact 36 px. Textarea mengikuti rows. Permukaan slate-50, border-input, rounded-control, ring emerald dan aria-invalid merah. Select memakai option native, null menjadi pilihan kosong dan undefined tetap uncontrolled. Konversi ID tetap di pemanggil. Tidak ada portal tambahan di dialog.
- Field menerima label, required atau optional, description dan error. Teruskan atribut dari fungsi anak ke kontrol. Label mandiri memakai htmlFor. InputGroup menerima leading dekoratif dan trailing interaktif. SearchInput menerima label, value dan onChange. Pertahankan toggle sandi dari autentikasi.
- Checkbox dan Switch memakai checked/onChange native. RadioGroup memakai fieldset dengan legend dari pemanggil dan RadioGroupItem bernama sama. RadioGroup tersedia untuk formulir yang sesuai.

| Inventaris UI-S2 | Cakupan |
| --- | --- |
| Diadaptasi | Login, pengaturan sandi akun, pencarian dan formulir Divisi/Karyawan, ukuran halaman Absensi, formulir Laporan, Pelanggan, Target, dialog tugas/subtugas, Aktivitas, Audit Trail dan kalender pengaturan. FormDialog memakai loading. |
| Dipertahankan | Tidak ditemukan formulir profil mandiri. Kontrol tanggal/jam, file, kamera, GPS, autocomplete, multi-select, drag, editor inline, kalender absensi dan interaksi CRM khusus tetap terpisah. |
| Risiko tersisa | Verifikasi fokus, kontras dan ukuran di perangkat nyata, dropdown native dalam drawer, clear pencarian dan tombol kirim saat jaringan lambat. Layout modal tetap mengikuti UI-S1. |

## UI-S2.1 — Penyelarasan registry resmi

Bagian ini menggantikan API UI-S2 yang berubah. Konfigurasi new-york, Tailwind 4, slate dan Lucide tetap. CLI mendeteksi Next.js 16.4.5. Sumber dari https://ui.shadcn.com/r/styles/new-york-v4/{name}.json diperiksa di direktori temporer. Konten 14 berkas cocok persis dengan keluaran view sebelum penyesuaian. Skeleton dan Table juga dibandingkan tanpa dimigrasikan.

| Komponen | Audit sebelum | Sesudah |
| --- | --- | --- |
| label | Pembungkus HTML | Registry, hanya alias cn lokal |
| button, input, textarea, field, input-group, checkbox, radio-group, select, switch | Pembungkus HTML dan komposisi native | Registry disesuaikan dengan tema dan kontrak Alego |
| spinner | Pembungkus ikon khusus | Registry dengan label Memuat dan reduced motion |
| dialog | Adaptasi Radix UI-S1, asal lengkap belum terbukti | Root, trigger, portal dan close dari registry. Konten, header, footer, judul dan deskripsi tetap disesuaikan |
| separator, native-select | Belum ada | Separator resmi dengan alias lokal dan NativeSelect disesuaikan |
| SearchInput, FormDialog, Failure, Modal, Skeleton, motion | Khusus aplikasi | Dipertahankan. SearchInput memakai komposisi InputGroup resmi |
| FormField | Sebelumnya API render prop Field | Adaptor Field, FieldLabel, FieldDescription dan FieldError untuk pengaturan sandi |
| Table.tsx | Kosong, asal tidak diketahui | Tetap kosong |

Primitif registry memakai nama kebab-case huruf kecil. Button memakai CVA dan Slot, default type button, varian primary dan ekspor primary/secondary untuk Motion. Gunakan loading pada tombol native dan beri aria-label untuk aksi ikon. Warna emerald, ring, radius-control dan tinggi 40/36 px mengikuti token lama. Dialog mempertahankan portal ke drawer native, pemulihan fokus, Motion, area aman dan badan bergulir.

Select komposit memakai value string dan onValueChange. Untuk portal di dialog native, berikan container pada SelectContent. Formulir lama mengimpor NativeSelect sebagai Select agar option kosong, null, ID numerik, event dan FormData tetap berlaku. Gunakan size="sm" untuk versi ringkas. Checkbox dan Switch memakai onCheckedChange. RadioGroup memakai RadioGroupItem dan onValueChange. Kontrol khusus UI-S2 tetap native. Uji fokus dan validasi checkbox wajib, drawer, pencarian, serta dropdown pada perangkat nyata.

Perintah yang dijalankan dari frontend_v2 (hasil view diarahkan ke berkas temporer).

```sh
npx --yes shadcn@latest info
npx --yes shadcn@latest --version
npx --yes shadcn@4.24.1 view button input textarea label field input-group checkbox radio-group select switch spinner dialog separator native-select
npm install radix-ui class-variance-authority --ignore-scripts --no-audit --no-fund --fetch-retries=1
npm uninstall @radix-ui/react-dialog --ignore-scripts --no-audit --no-fund
```

Versi terkunci radix-ui 1.10.1 dan class-variance-authority 0.7.1. Dialog modular kini transitif. Popper memerlukan rantai Floating UI yang memperbarui core dan dom ke 1.8.1 serta utils ke 0.2.13.

Untuk penambahan berikutnya, jalankan info dan view versi CLI terverifikasi di direktori sementara dengan konfigurasi yang sama. Bandingkan sumber dan dependensi, gunakan add hanya di salinan terisolasi bila diperlukan, lalu gabungkan perubahan secara selektif. Hindari init dan overwrite di aplikasi. Periksa casing Git, TypeScript, lint dan tes konsumen.

## UI-S3 — Dialog dan drawer

Sumber resmi new-york dari `npx --yes shadcn@4.24.1 view alert-dialog sheet scroll-area` diperiksa di berkas temporer. Ketiganya memakai radix-ui, cn dan Button UI-S2.1 tanpa dependensi tambahan. Penyesuaian meliputi warna, radius, gerakan terbatas, area aman dan label Indonesia.

| Penggunaan | Komponen dan batas |
| --- | --- |
| Formulir | FormDialog untuk Aktivitas, submit tertaut melalui formId. DialogFrame kini memakai Radix Dialog dan DialogTitle untuk layout Karyawan, Divisi, Pelanggan, Target, kategori dan kalender. Pertahankan validasi, draft dan aksi khusus. |
| Detail | DetailDialog menyediakan X dan Tutup. Digunakan pada detail absensi, riwayat koreksi, laporan, anomali dan Audit Trail. Modal menyediakan isi bergulir, ukuran sm sampai 2xl dan footer opsional untuk izin, koreksi, kamera, pemilih dan tindakan tugas. |
| Konfirmasi | ConfirmDialog memakai AlertDialogCancel untuk fokus awal. Aksi eksplisit menunggu pemanggil menutup setelah sukses. Dipakai untuk arsip/pulihkan profil, hapus divisi, catatan, aktivitas, hari libur dan label, arsip/pulihkan CRM, serta duplikasi, Sampah dan pemulihan tugas/subtugas. |
| Drawer | AppSheet dan SheetTitle menggantikan dialog native Tugas. Panel desktop 60/40 dan tata letak seluler dipertahankan. ScrollArea untuk pilihan anggota dan label. Input inline, menu, antrean dan aturan bukti tetap di workspace. |
| Media | ImagePreviewDialog untuk foto absensi dan gambar Aktivitas melalui BFF privat. PDF tetap di tab terpisah. Kamera, pratinjau lokal unggahan, unduhan izin dan bukti asli mempertahankan alur khusus. |

Gunakan satu portal Radix per lapisan. Biarkan Radix mengatur Escape, penahanan fokus dan penguncian gulir. Pulihkan fokus hanya jika pemicu masih terhubung. Dialog memakai Motion, Sheet dan AlertDialog memakai animasi CSS saat gerakan diizinkan. Select lama tetap native. Hindari tombol kirim di luar formulir tanpa atribut form.

Pengecualian terinventarisasi. Drawer navigasi seluler tetap native karena terkait breakpoint dan toggle sidebar. Tidak ditemukan alert/confirm browser pada aplikasi aktif atau dialog profil mandiri. AccountsPage lama tetap memakai adaptor Modal, tanpa perubahan akses. Pembatalan izin dan tinjauan koreksi tetap berupa formulir bertahap karena memerlukan data tambahan.

QA manual tertunda. Uji Tab, Escape per lapisan, fokus kembali dan gulir setelah penutupan pada Tugas → Aktivitas → Select, laporan → hapus catatan, detail absensi → foto, dan Target → pemilih. Periksa kegagalan simpan, pembatalan, input tidak valid, keyboard ponsel, area aman, gerakan terbatas dan sinkronisasi Board/List.

## UI-S4.1 — Fondasi Data Table

Registry new-york diperiksa melalui `npx --yes shadcn@4.24.1 view table pagination dropdown-menu skeleton empty`. Table.tsx kosong dan tanpa pemanggil diganti lewat rename Git ke table.tsx. Table, Pagination, DropdownMenu dan Empty memakai sumber resmi dengan token Alego dan label Indonesia. Skeleton resmi diintegrasikan ke Skeleton.tsx agar kapitalisasi impor lama serta LoadingRegion, LoadingRows dan TableSkeleton tetap kompatibel. npm menambahkan @tanstack/react-table 8.21.3 dan @tanstack/table-core 8.21.3 (transitif).

### Kontrak komponen

- components/shared/data-table/DataTable (berkas data-table.tsx) menerima data T[], columns ColumnDef<T>[], getRowId, label, pagination, onPage dan retry. Gunakan ID entitas yang stabil. mobile opsional merender kartu di bawah md. Panel induk menyediakan radius dan batas luar. RowActions menampilkan detail, edit opsional, dan aksi sekunder terpisah lewat menu. Server tetap memeriksa izin.
- Beri total termasuk nol untuk data server. TanStack memakai manualPagination dan manualSorting tanpa menyaring ulang. Tanpa total, berikan seluruh data untuk pemrosesan klien. Pasangkan sorting dengan onSortingChange. Kolom server harus mendeklarasikan enableSorting hanya jika API mendukungnya. visibility dan onVisibilityChange mengontrol kolom. Tidak ada seleksi baris.
- Pagination TanStack berbasis nol. Laravel memakai page mulai 1, per_page, data[], current_page, last_page dan total. pageIndex + 1 hanya saat membangun permintaan. Perubahan ukuran atau filter kembali ke awal. Pilihan 10 (bawaan), 25, 50 dan 100 sesuai batas API pilot.
- useTablePages dan tablePage menjembatani useInfiniteQuery lama. Gulir otomatis menampilkan halaman kumulatif dengan Muat lagi sebagai alternatif. Navigasi eksplisit menampilkan satu halaman, menggunakan halaman cache bila tersedia atau mengubah halaman awal pada kunci daftar yang sama cakupannya. Gulir otomatis dapat diaktifkan kembali. TanStack Query tetap satu-satunya pemilik data jaringan.
- Skeleton mengikuti jumlah kolom terlihat. Saat penyegaran, data tetap terlihat. Bedakan data kosong, pencarian tanpa hasil, halaman tidak lagi tersedia dan kegagalan yang dapat dicoba ulang. React Compiler melewati optimasi useReactTable karena API mutabel. Jangan meneruskan objek tabel ke konsumen yang bergantung pada memoization otomatis.

### Inventaris migrasi

| Modul | Pemrosesan, filter dan presentasi | Status |
| --- | --- | --- |
| Karyawan | Laravel, pencarian, status, peran, divisi dan arsip. Avatar atau inisial, detail, edit, arsip/pulihkan. | Pilot, tabel desktop dan kartu seluler |
| Divisi | Laravel, pencarian dan status. Detail, edit dan hapus. | Pilot, tabel desktop dan kartu seluler |
| Pelanggan dan Target | Daftar server, pencarian dan filter domain. Kategori memakai filter klien dan potongan 10 atau 12 baris. | Tetap, termasuk grid Target |
| Laporan Harian dan Absensi | Pagination server, periode, pencarian, divisi dan status. Matriks mingguan dan kalender memakai navigasi khusus. | Tetap |
| Izin dan koreksi | Pagination server, karyawan, tanggal, divisi, jenis dan status bila tersedia. | Tetap |
| Audit Trail | Pagination server, pencarian, tanggal, modul dan aksi. | Tetap |
| Pengaturan | Kalender libur per tahun tanpa pagination lokal. | Tetap |

Urutan Karyawan dan Divisi mengikuti server tanpa kontrol sort karena tidak ada parameter sort. Tabel lain mempertahankan overflow dan navigasi masing-masing. Board, List, timeline, analitik dan QA manual UI-S3 tetap di luar migrasi ini.

## DOC-01 · Tata kelola permanen

Pondasi wajib untuk implementasi frontend baru adalah shadcn/ui resmi. Periksa komponen bersama dahulu dan gunakan ulang primitif resmi terpasang. Jika kurang, periksa registry resmi dan gunakan sumber resmi kompatibel dengan frontend_v2/components.json, new-york dan Radix. Jangan inisialisasi ulang, menimpa kustomisasi tanpa meninjau diff, meniru komponen resmi yang sesuai atau menambah pustaka UI pesaing.

Pertahankan tema emerald Alego, variabel CSS semantik, tipografi, spasi, ikon Lucide, interaksi Motion yang sesuai, reduced motion, fokus aksesibel konsisten dan kapitalisasi impor Linux. Mode gelap hanya atas permintaan eksplisit. Gunakan TanStack Table bila sesuai dan pertahankan TanStack Query. Navigasi halaman cukup breadcrumb tanpa judul dan deskripsi berulang.

Pertahankan komponen bisnis khusus dengan primitif resmi dan token Alego bila memungkinkan. Catat alasan pengecualian. Dialog memakai header tetap, isi bergulir mandiri, footer aksi tetap, tombol tutup aksesibel dan safe area seluler tanpa aksi berulang.

Lihat [cakupan komponen dan pengecualian](design-system/COMPONENTS.md) serta [interaksi dialog](design-system/DIALOG_GUIDELINES.md).

## DOC-02 · Interaksi responsif yang disetujui

Pada desktop gunakan Popover untuk pilihan sederhana, Combobox atau Command untuk pencarian, Dialog untuk pilihan kompleks, DropdownMenu untuk aksi kontekstual, Calendar dalam Popover untuk tanggal dan Sheet kanan untuk detail tugas. Pada seluler gunakan Bottom Sheet untuk status, prioritas, pilihan sederhana, label dan aksi kontekstual, tambahkan pencarian untuk pilihan yang dapat dicari dan Calendar untuk tanggal. Detail tugas memakai Sheet layar penuh bertab Detail dan Aktivitas.

Gunakan ulang komponen resmi registry shadcn/ui dengan token emerald Alego dan Radix. Pertahankan Lucide, Motion, TanStack Query, TanStack Table, dnd-kit dan mutasi optimistis. Bagikan logika bisnis antarukuran layar. Tampilkan pilihan kini, dukung keyboard, alternatif tooltip melalui sentuhan, safe area dan reduced motion. Jaga header dan footer formulir tetap, isi bergulir mandiri, lapisan bertingkat kompatibel Safari serta pemulihan fokus setelah tutup. Kontrol native hanya untuk pengecualian teknis atau aksesibilitas yang didokumentasikan.

Catatan NativeSelect sebelumnya menjelaskan kondisi lama. Drawer navigasi native tetap pengecualian karena integrasi breakpoint dan sidebar. Uji urutan penutupan lapisan teratas serta fokus pemicu yang masih tersedia dengan [QA Safari](development/QA_CHECKLIST.md). Untuk grafik dasbor gunakan Chart resmi shadcn dengan Recharts yang ada.

### Editor bersama

Satu editor rich text digunakan untuk [laporan](modules/10-daily-report/README.md), [tugas](modules/15-task-subtask/README.md) dan [aktivitas](modules/16-activity/README.md). Sediakan tebal, miring, daftar bernomor dan berpoin melalui keyboard maupun sentuhan. Deskripsi wajib pada laporan dan aktivitas, opsional pada tugas. Pertahankan draf laporan terisolasi dan kontrol lampiran aktivitas terpisah. Format penyimpanan dan migrasi teks lama perlu keputusan teknis. [UI-S4.2](product/ROADMAP.md) masih rencana.

## DOC-03 · Dasbor, notifikasi, audit, rekap dan profil

Lanjutkan fondasi shadcn/ui resmi dan token semantik emerald, identitas halaman cukup breadcrumb. Gunakan ikon Lucide dengan nama aksesibel, keyboard, fokus terlihat, alternatif sentuh untuk tooltip serta reduced motion. Ikuti [pedoman responsif](design-system/RESPONSIVE.md) dan aturan DOC-02 untuk Popover sederhana atau Dialog kompleks di desktop dan Bottom Sheet sederhana di seluler. Tabel TanStack mengikuti [pedoman tabel](design-system/TABLE_GUIDELINES.md). Samakan ukuran skeleton dengan muatan akhir. Setiap panel memiliki keadaan kosong, galat dan retry sendiri.

Kartu menuju hasil berfilter yang diizinkan. Gunakan Sonner untuk pesan singkat tanpa menggandakan notifikasi. AlertDialog untuk konfirmasi keluar. Pertahankan pembaruan optimistis dan posisi gulir ketika data lain berubah. Audit hanya menandai data baru sampai pengguna menyegarkan.

### Safari macOS dan iOS

Verifikasi tumpukan Sheet, Dialog dan konfirmasi. Klik dan sentuhan harus mencapai lapisan teratas, fokus kembali ke pemicu yang tersedia, latar baru aktif setelah lapisan terakhir tertutup. Header dan footer tetap, isi bergulir sendiri. Periksa tinggi viewport dinamis, fallback, safe area, lanskap dan keyboard virtual. AdminLayout menangkap tombol yang diklik tanpa fokus. Saat Radix membuka overlay dan fokus tertinggal pada body atau kontainer induk seperti Sheet, useOverlayFocus dapat memakai tombol di dalamnya pada frame aktivasi. Fokuskan pemicu sebelum showModal agar WebKit memiliki tujuan saat drawer navigasi ditutup. Hormati pemindahan fokus eksplisit, pemicu yang terlepas, inert, aria-hidden dan drawer tertutup. [QA UI-HF-01](development/QA_CHECKLIST.md) lulus pada WebKit Windows. Safari fisik tetap menjadi pemeriksaan rilis.

## DOC-04 · Operasi teknis

Sidebar Operator mengelompokkan Pemantauan (Penggunaan Aplikasi, Audit Trail, Log Kesalahan, Kesehatan Sistem) dan Pemeliharaan (Backup & Pemulihan, Pengelolaan Penyimpanan). Ikuti urutan ini untuk MOD-24, MOD-21, dua menu MOD-25, MOD-26 dan MOD-27. Identitas halaman cukup breadcrumb.

Gunakan shadcn/ui resmi, token semantik emerald Alego, Radix, Lucide, Recharts dan TanStack DataTable. Navigasi keyboard, fokus terlihat, status berteks selain warna, Motion dengan reduced motion, skeleton konsisten dan feedback Sonner. Indikator progres aksesibel mengumumkan tahap dan hasil, gunakan progres tak tentu jika total tidak diketahui. Jangan sembunyikan kegagalan sebagian.

Desktop memakai Popover untuk pilihan sederhana dan Dialog untuk alur kompleks. Seluler memakai Bottom Sheet untuk pilihan sederhana. Detail memakai Sheet responsif. Gunakan AlertDialog untuk tindakan sensitif dengan konsekuensi, cakupan, alasan bila wajib dan pencegahan submit ganda. Header dan footer tetap, badan bergulir mandiri. [Skenario Safari dan iOS](development/QA_CHECKLIST.md) belum diverifikasi.
