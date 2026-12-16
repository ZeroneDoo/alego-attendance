# Alego — Frontend Design System & UI/UX Guidelines

## 1. Document Information

| Property | Value |
|---|---|
| Project | Alego Attendance & Work Management System |
| Version | 1.0.0 |
| Last Updated | 2026-12-15 |
| Scope | Frontend UI/UX |
| Active Application | frontend_v2/ |
| Status | Draft — Pending Design Audit |
| Design Strategy | Existing Design First |

## 2. Purpose

This document defines the visual design, component styling, interaction patterns, and user experience guidelines for the Alego frontend application.

The primary objective is to maintain visual consistency throughout incremental development.

New features must feel like a natural extension of the existing application rather than independently designed pages.

This document applies to all frontend modules and all supported user roles.

## 3. Core Design Principles

### 3.1 Existing Design First

The existing frontend implementation is the primary visual reference.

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

Use the following existing implementations as primary references:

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

### 5.1 Token Source of Truth

Existing global CSS, Tailwind configuration, theme variables, and shared components must be inspected before introducing new design tokens.

The values below are preliminary references.

They must not override verified existing design tokens without approval.

### 5.2 Primary Color

| Token | Preliminary Value | Usage |
|---|---|---|
| Primary | Emerald 600 | Primary actions |
| Primary Hover | Emerald 700 | Hover state |
| Primary Accent | Emerald 500 | Focus and highlights |
| Primary Surface | Emerald 50 | Subtle backgrounds |

### 5.3 Neutral Colors

| Token | Preliminary Value | Usage |
|---|---|---|
| Text Primary | Slate 900 | Main text |
| Text Secondary | Slate 600 | Secondary information |
| Text Muted | Slate 500 | Metadata |
| Placeholder | Slate 400 | Input placeholders |
| Border | Slate 200 | Component borders |
| Surface | White | Cards and panels |
| Surface Muted | Slate 50 | Secondary backgrounds |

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

Maintain a consistent hierarchy:

| Element | Suggested Tailwind Reference |
|---|---|
| Page title | text-2xl, font-semibold |
| Section title | text-lg, font-semibold |
| Card title | text-sm or text-base, font-medium |
| Body text | text-sm |
| Form label | text-sm, font-medium |
| Supporting text | text-xs or text-sm |
| Table header | text-xs, font-medium |
| Summary value | text-2xl or text-3xl |

These are reference values only.

Existing verified component typography takes precedence.

Avoid unnecessary font-size variations.

## 7. Spacing and Layout

Use the existing Tailwind spacing scale.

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

Preserve existing component styling.

Common preliminary references:

| Component | Suggested Radius |
|---|---|
| Button | rounded-lg or rounded-xl |
| Input | rounded-xl |
| Card | rounded-xl or rounded-2xl |
| Modal | Existing modal radius |
| Status indicator | rounded-full |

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

All dashboards must share the same design language.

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

Reuse existing transition patterns.

Prefer subtle transitions for:

- Hover states.
- Focus states.
- Dropdowns.
- Modal visibility.
- Sidebar interactions.

Avoid unnecessary motion.

Do not introduce animation libraries solely for decorative effects.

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

During the initial design audit, record the verified values for:

| Property | Verified Value |
|---|---|
| Font family | TBD |
| Primary color | TBD |
| Secondary color | TBD |
| Page background | TBD |
| Card background | TBD |
| Primary text color | TBD |
| Secondary text color | TBD |
| Border color | TBD |
| Button radius | TBD |
| Input radius | TBD |
| Card radius | TBD |
| Modal radius | TBD |
| Sidebar dimensions | TBD |
| Header dimensions | TBD |
| Content spacing | TBD |
| Responsive breakpoints | TBD |
| Dark mode support | TBD |
| Notification component | TBD |
| Loading component | frontend_v2/components/ui/Skeleton.tsx |

Replace TBD values only after inspecting the actual implementation.

Record the relevant source file or component for each verified value.

Do not treat preliminary design references as finalized tokens.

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

- Floating application shell.
- Soft neutral and slightly green-tinted backgrounds.
- Emerald primary accent.
- White content surfaces.
- Rounded panels.
- Subtle borders and shadows.
- Compact typography.
- Outline iconography.
- Clear information hierarchy.
- Restrained semantic status indicators.

The existing application screenshots and their corresponding source components are the primary visual references.

Exact design tokens must be verified against the source code.

### Application Shell Preservation

Preserve the existing:

- Floating sidebar.
- Separate topbar.
- Rounded main content canvas.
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

- Featured green gradient summary cards.
- Modal backdrop blur.
- Rounded floating application panels.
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
