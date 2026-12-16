# Alego — ROADMAP

Version 1.0.0 | 14 Desember 2026 | Draft for Review

## Development phases
| Phase | Deliverables | Status |
|---|---|---|
| 1 Foundation | Auth, Sanctum, NextAuth, BFF, layout | Previously reported working; not retested |
| 2 Data Master | Employee, Division, automatic code, avatar, audit | Foundation developed; not retested |
| 3 Attendance | Camera/GPS, watermark, check-in/out, calendar, monitoring | Continue development |
| 4 Schedule & Daily Report | Global config, migration, availability, create/edit/history/monitoring | 4.1–4.3 verified in QA. Daily Report frontend pending |
| 5 Target & Activity | Collective target, assignment, activity, contribution and progress | Planned |
| 6 Dashboard | Three role dashboards, summary API | Planned |
| 7 Reporting | Three report types, filters, summary, Excel/PDF, BFF binary | Planned |
| 8 QA & Release | Integration/E2E/security/responsive/performance, migration, UAT, deploy | Planned |

## Testing strategy
Unit: schedule, deadline, attendance state, target aggregate/contribution, role/date validation, report transform. Backend feature: auth/ownership, master CRUD/uniqueness/transaction, attendance concurrency, report deadline, target assignment/period, activity mutations, exports, schedule and audit. Frontend: loading/error/empty, role navigation, camera/GPS, calendar, availability, progress, download.

| E2E | Expected |
|---|---|
| Employee login → check-in → report → edit → checkout → history → logout | Valid personal workflow |
| Admin target 100 → assign A/B → A adds 60, B adds 50 | 110%, no approval, export valid |
| Admin report filter → Excel/PDF | Files match all filtered rows |
| Employee attempts admin URL/other employee data/unassigned target | All rejected |
| Check-in 10:30, report 11:00, edit 15:30, edit 16:01 | First two report operations succeed, last rejected |

Edge cases: camera/GPS denied or timeout, low accuracy warning (policy TBD), upload/database failure cleanup, concurrent duplicates, checkout without check-in, clock manipulation, target not started/ended, overachievement, zero target, empty/failed export, future calendar days, reverse geocoding failure (retain coordinates), midnight rules TBD.

## Definition of Done
- [ ] Authentication and role authorization
- [ ] Employee and Division management; automatic code
- [x] Configurable global schedule via Laravel API (4.1)
- [x] Schedule frontend integration (4.2)
- [ ] Check-in/out selfie GPS and permanent watermark
- [ ] Duplicate attendance prevention; calendar and monitoring
- [x] 4.3 Laravel Daily Report, deadline snapshots, monitoring and administrative notes
- [x] 4.4–4.5 Daily Report BFF, Employee UI and read-only notes on own detail
- [x] 4.6–4.7 Daily Report dashboards, admin monitoring, notes list and textarea, create and author-only edit/delete
- [x] Shared Skeleton, safe plain-text rendering and targeted per-report notes cache invalidation
- [ ] Collective target creation and assignment
- [ ] Activity without approval; accurate progress beyond 100%
- [ ] Three role dashboards
- [ ] Attendance, Daily Report and Target reporting
- [ ] Excel and PDF export
- [ ] Activity Logs
- [ ] Authorization/ownership, responsive and migration tests
- [ ] Security/privacy requirements and release-blocking decisions resolved
- [ ] UAT approved

## Post-MVP
Event Planning: confirmed future fields name, location, date, requirements. Proposed description, PIC, assigned employees, budget, checklist, timeline, progress, attachments. Separate entities events, event_assignments, event_requirements, event_checklists, event_attachments; no MVP migration. Work Management may group target and event types.

Customer Management: customer data/contact/history/notes/ownership. Individual Target: per-person goals and configurable target type. Other possibilities: leave, reminders, advanced analytics, scheduled reporting, shifts, division schedules, PWA, event calendar, marketing analysis. All outside current MVP.

## Release blockers
See [PRD open decisions](PRD.md#9-risks-assumptions-dan-open-decisions). No actual code, migrations or tests executed for this documentation.


## Backlog setelah fondasi jadwal

- Peningkatan visual kartu ringkasan absensi dengan warna semantik, ikon dan label untuk check-in, check-out dan belum check-in tanpa mengubah perhitungan.
- Pengajuan izin/cuti karyawan, pemberitahuan dan monitoring Admin, integrasi ringkasan serta kalender. Putuskan persetujuan, izin akses, kategori, lampiran dan pengecualian laporan sebelum implementasi.
- Daily Report memakai Skeleton bersama dan tidak memerlukan drag and drop. Evaluasi dnd-kit hanya jika Target dan Activity membutuhkan Kanban, pengurutan atau interaksi seret dan lepas.

### Laporan harian · 4.6–4.7

4.6–4.7 · Monitoring laporan, catatan administratif dan ringkasan tiga dashboard diimplementasikan. Hasil QA dan batas verifikasi tercatat di PROGRESS. Regresi lintas modul tetap dijadwalkan pada 4.8.
