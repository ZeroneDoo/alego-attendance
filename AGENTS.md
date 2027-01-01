# AGENTS.md — Alego Attendance Management System

## Project Context

Alego is an existing employee attendance and work management application.

This is a brownfield project. Continue and improve the existing implementation rather than rebuilding the application from scratch.

## Technology Stack

- Backend: Laravel
- Frontend: Next.js 16
- Database: MySQL 8
- Authentication: NextAuth and Laravel Sanctum
- API Architecture: Backend for Frontend (BFF)
- Server State Management: TanStack Query

## Project Directories

- `backend/`: Laravel backend application.
- `frontend_v2/`: Active Next.js frontend application.
- `frontend/`: Legacy frontend application.
- `docs/`: Product and technical documentation.

Do not modify the legacy frontend unless explicitly requested.

## Titik masuk DOC-05C

Baca [posisi tunggal](docs/development/CURRENT_PHASE.md), instruksi direktori terkait dan [alur Codex](docs/development/CODEX_WORKFLOW.md). Ikuti [peta konteks](docs/development/MODULE_CONTEXT_MAP.md) dari kartu fase, FR/BR, GAP, TC dan checkpoint ke modul serta konsumen langsung. Buka hanya bagian relevan dari indeks docs/README.md, PRD, ARCHITECTURE, DATABASE, API, ROADMAP dan PROGRESS. Untuk frontend baca docs/DESIGN_SYSTEM.md sebelum merencanakan UI.

Kerjakan satu subfase yang diminta. Jaga perubahan pengguna. Berhenti pada batas fase atau hambatan nyata, catat bukti dan jangan menjalankan fase berikut otomatis.

- Git dikelola pengguna. Inspeksi saja kecuali ada instruksi khusus untuk tindakan tertentu. Deployment manual dan operasi produksi memerlukan izin eksplisit.
- Definisi migrasi boleh dalam lingkup. Uji hanya setelah isolasi DB terbukti. Migrasi development manual kecuali diizinkan khusus. Jangan reset DB aplikasi atau memakai development dan produksi untuk tes.
- Instal hanya dependensi yang disetujui eksplisit di roadmap pada fase terkait setelah memeriksa kebutuhan, kompatibilitas, duplikasi, package manager dan lockfile. Usulan dan tambahan lain memerlukan konfirmasi.
- Ikuti [validasi](docs/development/VALIDATION_MATRIX.md), [DoD](docs/development/DEFINITION_OF_DONE.md) dan [serah terima](docs/development/SESSION_HANDOFF.md). Catat checkpoint di docs/PROGRESS.md dan perbarui posisi tunggal. Laporan ringkas memuat status, ID, perubahan, bukti, dampak, QA, keterbatasan dan usulan berikutnya.

## Design Standards

- Follow `docs/DESIGN_SYSTEM.md` and prioritize existing UI-R1 through UI-R4 references.
- Reuse shared UI components and motion primitives. Preserve Alego branding and visual consistency.
- Avoid unsolicited redesigns.

## Implementation Quality

### General Principles

- Prefer simple, purposeful, and maintainable solutions.
- Extend existing implementations instead of reinventing them.
- Avoid generic AI-generated implementation patterns.
- Do not overengineer straightforward requirements.
- Do not introduce speculative abstractions.
- Do not introduce unnecessary dependencies.
- Do not generate unused components, utilities, services, or types.
- Do not add redundant comments that merely describe obvious code.
- Follow existing naming and coding conventions.
- Do not invent API contracts, database fields, or business rules.
- Do not fabricate implementation or validation results.

### Quality Review

Before completing an implementation:

1. Review changes for unnecessary complexity.
2. Identify duplicated functionality.
3. Verify that existing components and utilities are reused.
4. Verify that every new abstraction has a concrete purpose.
5. Verify consistency with the existing architecture.
6. Remove unnecessary code introduced by the current task.
7. Verify that the implementation satisfies actual requirements.

Avoid unrelated cleanup or refactoring.

## General Rules

- Reuse existing components, services, repositories, and utilities.
- Do not introduce a new architecture without approval.
- Do not duplicate existing functionality.
- Do not change unrelated files.
- Do not introduce unnecessary dependencies.
- Preserve existing working functionality.
- Never expose credentials, secrets, or authentication tokens.
- Jangan reset database aplikasi. Operasi destruktif lain memerlukan persetujuan eksplisit.
- Do not assume that a feature is complete based only on its file structure.
- Surface unresolved conflicts between requirements, documentation and implementation.

## Development Tooling — RTK Token Optimization

This project uses RTK (Rust Token Killer) to reduce unnecessary terminal output and AI context consumption during development.

### RTK Usage

Codex can load RTK.md and a PreToolUse hook from the user's global configuration.
Check `rtk init --codex --show` and the hook's shell matcher before adding local hooks.
Run native commands under an active rewrite hook. In other shells (including PowerShell
when the matcher is Bash), use a single explicit RTK prefix where available.
Use `rtk gain` for measured totals and state the scope of the report.

- Load the installed RTK skill when available.
- Read the generated RTK.md instructions when present.
- Prefer RTK-wrapped commands for supported development operations.
- Verify RTK availability and supported commands before use.
- Respect existing RTK hooks and configuration.
- Avoid wrapping commands twice.

Prefer RTK for supported operations involving:

- Git status, diff, and log.
- File discovery and directory inspection.
- Source code searches.
- TypeScript diagnostics.
- ESLint and build output.
- PHP and Laravel validation.
- Automated test output.

### Correctness and Safety

- Use RTK to reduce output, not to skip required work.
- Preserve command exit codes and actual validation results.
- Never suppress actionable errors, warnings, or failed assertions.
- Use unfiltered commands when complete diagnostic output is required.
- Fall back to native commands when RTK does not support an operation.
- Do not bypass sandbox restrictions or permission approval.
- Do not expose credentials, tokens, environment secrets, or sensitive employee data.

### Context Efficiency

- Inspect only files relevant to the current task.
- Avoid repeatedly reading unchanged files.
- Exclude generated and dependency directories from unnecessary searches.
- Do not repeatedly audit the entire project.
- Use targeted validation during implementation and complete required validation before finishing a phase.

### Reporting

At the end of each development phase:

- Report whether RTK was available and used.
- Include RTK savings from `rtk gain` when available.
- Distinguish measured savings from estimates.
- Report any commands that required unfiltered output.
- Never mark a failed or unverified operation as successful.

RTK is a development tool only. It must not become an application runtime dependency.

Project architecture, testing and business requirements remain in force when using RTK.

## Execution & Token Efficiency

- Respond in Bahasa Indonesia.
- Use English source code identifiers.
- Keep application UI in Bahasa Indonesia.
- Use RTK for supported commands.
- Use Ponytail Full when available in Codex (`$ponytail:ponytail full`). Verify availability in the current session before claiming it is active.
- Do not invoke Anti-Slop at any stage, including frontend planning and review. Retain the project's manual quality checks.
- Read only relevant files and documentation sections. Avoid redundant audits and repeated inspections.
- Prioritize implementation and correctness. Skip unrelated exploration, refactoring and completed work.
- Filter terminal output to actionable diagnostics. Never print entire source files or large logs.
- Keep progress updates concise. Limit final reports to 120 words unless explicitly instructed otherwise. Include a short manual testing checklist and identify untested behavior.

### Default validation scope

- Run only applicable TypeScript checks, ESLint on changed files, PHP syntax checks, targeted unit and integration tests, and `git diff --check`. Include authorization and data integrity tests whenever affected.
- Gunakan browser terarah untuk masalah interaksi nyata dan penutupan milestone yang relevan. Patuhi batas tugas aktif. Screenshot, regresi visual otomatis, matriks viewport menyeluruh dan suite penuh hanya atas permintaan eksplisit. Build produksi hanya bila diwajibkan fase atau diminta. Hindari layanan latar yang tidak diperlukan.
- Preserve security and correctness. Report coverage gaps explicitly and never treat skipped checks as passing.

## Implementation Constraints

- Reuse existing code and shared components.
- Prefer the smallest maintainable implementation.
- Avoid unnecessary abstractions and dependencies.
- Preserve existing Laravel and Next.js architecture.
- Preserve Repository, Service, Use Case, BFF
  and TanStack Query conventions.
- Do not remove architectural layers solely to reduce code.
- Preserve security, validation, authorization, transactions, concurrency protection and data integrity.
- Prefer targeted tests for affected modules. Never reduce required coverage to save tokens.
- No automatic commits.

## Alur berbasis spesifikasi DOC-01

Gunakan docs/README.md secara selektif. Identifikasi modul terdampak, baca spesifikasi terkait dan aturan bersama, periksa dependensi, bandingkan target disetujui dengan kode dan petakan dampak lintas modul. Implementasikan lingkup yang diminta, uji regresi terarah, perbarui dokumentasi terdampak, catat gap dan checkpoint. Rekomendasi tetap usulan. Pekerjaan rutin yang telah diotorisasi tidak memerlukan persetujuan ulang.

Untuk UI saja baca spesifikasi tampilan terkait dan docs/DESIGN_SYSTEM.md serta pertahankan aturan bisnis lainnya. Untuk perubahan bisnis tinjau modul dependen, perbarui kebutuhan dan tes, jaga integritas historis. Untuk API atau basis data periksa kontrak dan konsumen, kompatibilitas serta kebutuhan migrasi.

Pondasi wajib untuk implementasi frontend baru adalah shadcn/ui resmi. Periksa komponen bersama dahulu dan gunakan ulang primitif resmi terpasang. Jika kurang, periksa registry resmi dan gunakan sumber resmi kompatibel dengan frontend_v2/components.json, new-york dan Radix. Jangan inisialisasi ulang, menimpa kustomisasi tanpa meninjau diff, meniru komponen resmi yang sesuai atau menambah pustaka UI pesaing.

Pertahankan tema emerald Alego, variabel CSS semantik, tipografi, spasi, ikon Lucide, interaksi Motion yang sesuai, reduced motion, fokus aksesibel konsisten dan kapitalisasi impor Linux. Mode gelap hanya atas permintaan eksplisit. Gunakan TanStack Table bila sesuai dan pertahankan TanStack Query. Navigasi halaman cukup breadcrumb tanpa judul dan deskripsi berulang.

Pertahankan komponen bisnis khusus dengan primitif resmi dan token Alego bila memungkinkan. Catat alasan pengecualian. Dialog memakai header tetap, isi bergulir mandiri, footer aksi tetap, tombol tutup aksesibel dan safe area seluler tanpa aksi berulang.

## DOC-02 · Interaksi responsif

Pada desktop gunakan Popover untuk pilihan sederhana, Combobox atau Command untuk pencarian, Dialog untuk pilihan kompleks, DropdownMenu untuk aksi kontekstual, Calendar dalam Popover untuk tanggal dan Sheet kanan untuk detail tugas. Pada seluler gunakan Bottom Sheet untuk status, prioritas, pilihan sederhana, label dan aksi kontekstual, tambahkan pencarian untuk pilihan yang dapat dicari dan Calendar untuk tanggal. Detail tugas memakai Sheet layar penuh bertab Detail dan Aktivitas.

Gunakan ulang komponen resmi registry shadcn/ui dengan token emerald Alego dan Radix. Pertahankan Lucide, Motion, TanStack Query, TanStack Table, dnd-kit dan mutasi optimistis. Bagikan logika bisnis antarukuran layar. Tampilkan pilihan kini, dukung keyboard, alternatif tooltip melalui sentuhan, safe area dan reduced motion. Jaga header dan footer formulir tetap, isi bergulir mandiri, lapisan bertingkat kompatibel Safari serta pemulihan fokus setelah tutup. Kontrol native hanya untuk pengecualian teknis atau aksesibilitas yang didokumentasikan.

Ikuti kebutuhan editor bersama dan rencana UI-S4.2 di docs/DESIGN_SYSTEM.md serta docs/product/ROADMAP.md. Jangan menggandakan perilaku bisnis dalam adaptasi seluler.
