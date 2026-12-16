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

## Required Documentation

Before implementing a feature, read the relevant documentation:

- `docs/PRD.md`: Product requirements and business rules.
- `docs/ARCHITECTURE.md`: Application architecture.
- `docs/DATABASE.md`: Database structure and relationships.
- `docs/API.md`: API contracts.
- `docs/ROADMAP.md`: Development priorities.
- `docs/PROGRESS.md`: Implementation progress.
- `docs/DESIGN_SYSTEM.md`: Frontend designsystem, UI/UX guidelines, visual consistency, component reuse, and interaction patterns.

For every task involving frontend development, read DESIGN_SYSTEM.md before planning or implementing UI changes.

## Anti-Slop and Implementation Quality

Use available Anti-Slop Skills when performing relevant design, implementation, and code review tasks.

Anti-Slop Skills complement the existing project architecture and design system. They must not override confirmed product requirements or introduce unauthorized architectural changes.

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

Do not perform unrelated cleanup or refactoring under the justification of Anti-Slop.

## Development Workflow

1. Understand the requested task and relevant requirements.
2. Inspect the existing implementation.
3. Identify missing or incomplete functionality.
4. Prepare an implementation plan.
5. Implement changes using existing architectural conventions.
6. Validate and test the implementation.
7. Update affected documentation and development progress.

## General Rules

- Reuse existing components, services, repositories, and utilities.
- Do not introduce a new architecture without approval.
- Do not duplicate existing functionality.
- Do not change unrelated files.
- Do not introduce unnecessary dependencies.
- Preserve existing working functionality.
- Never expose credentials, secrets, or authentication tokens.
- Do not perform destructive database operations without approval.
- Do not assume that a feature is complete based only on its file structure.
- Do not silently resolve conflicts between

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

RTK complements, but does not replace, project architecture rules, Anti-Slop skill instructions, testing requirements, or business requirements.
