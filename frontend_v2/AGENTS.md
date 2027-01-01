<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Design System Compliance

Read `../docs/DESIGN_SYSTEM.md` before implementing or modifying frontend interfaces.

Follow the Existing Design First strategy.

- Use existing Employee and Division pages as primary visual references.
- Inspect existing global styles and design tokens.
- Reuse existing shared components.
- Preserve the existing application shell.
- Preserve typography, colors, spacing, borders, shadows, and component styling.
- Maintain consistent UI across Super Admin, Admin, and Employee.
- Preserve existing responsive behavior.
- Do not introduce a new UI framework or design system.
- Do not redesign unrelated pages.
- Do not modify global design tokens without explicit approval.
- Treat preliminary design tokens as unverified until the design audit is completed.

When creating new interfaces, extend the existing visual language instead of inventing a new one.

Report any proposed changes that may affect the global design system before implementation.

## Frontend Design System Audit

This section applies only to explicitly requested design audits. Follow the root validation scope for browser and screenshot work.

Read docs/DESIGN_SYSTEM.md.

Perform a read-only audit of the existing frontend visual design.

Inspect:

- Global CSS and theme configuration.
- Tailwind configuration and existing utility classes.
- Root layout and font configuration.
- Existing sidebar and header.
- Shared UI components.
- Employee Management pages.
- Division Management pages.
- Existing dashboard components.
- Forms, tables, cards, modals, and status indicators.
- Responsive layouts.
- Loading, empty, error, and success states.

Identify and document:

1. Actual color palette.
2. Actual font family and typography hierarchy.
3. Existing spacing conventions.
4. Border radius conventions.
5. Border and shadow styles.
6. Existing iconography.
7. Reusable UI components.
8. Existing page layout patterns.
9. Responsive design conventions.
10. Existing interaction patterns.
11. Visual inconsistencies.
12. Components that should be reused for the Role-Based Dashboard Foundation.

Provide a Design System Audit section in the final audit report.

Include a verified design token table with actual values and source file references.

Propose updates to docs/DESIGN_SYSTEM.md based on verified findings.

Do not modify DESIGN_SYSTEM.md, global CSS, shared components, or existing pages during the audit.

Do not introduce a new visual design.

Wait for developer approval before applying any changes.

## Frontend Design Guidelines

Do not invoke Anti-Slop at any stage. Follow the root AGENTS.md design standards for UI planning, implementation, and visual review.

The existing Alego frontend and docs/DESIGN_SYSTEM.md remain the primary visual references.

### Avoid Generic AI Design Patterns

- Unnecessary gradients.
- Excessive glassmorphism.
- Decorative glowing effects.
- Arbitrary color palettes.
- Excessive border radius.
- Unnecessary card nesting.
- Excessive whitespace without functional purpose.
- Decorative icons without meaningful context.
- Generic dashboard layouts unrelated to user workflows.
- Unnecessary charts and statistics.
- Marketing-style hero sections inside operational pages.
- Excessive animations.
- Unnecessary badges and status indicators.
- Generic or overly verbose interface copy.

These restrictions must not remove intentional patterns already present in the approved design.

### Preserve Existing Visual Identity

- Reuse existing typography.
- Reuse existing colors and semantic tokens.
- Reuse existing spacing conventions.
- Reuse existing form, table, modal, and button styles.
- Preserve the existing application shell.
- Preserve responsive behavior.
- Maintain visual consistency across all user roles.

### Functional UI Requirements

Every UI element must have a clear purpose.

Prioritize:

- Information hierarchy.
- Operational efficiency.
- Readability.
- Accessibility.
- Responsive behavior.
- Meaningful interaction states.
- Real API integration.

Do not fabricate data to make an interface appear complete.

### Frontend Quality Gate

Before completing a frontend task, review the affected source against the following criteria. Identify any behavior that still requires manual verification.

Verify that:

- The interface looks like a natural extension of Alego.
- Existing components are reused appropriately.
- The design does not introduce unnecessary visual complexity.
- The implementation does not introduce unnecessary code complexity.
- All displayed information serves an actual user requirement.
- No unrelated visual changes have been introduced.

If a design recommendation conflicts with the existing Alego design system, preserve the existing design and report the conflict.

# Alego Frontend Development Instructions

## Scope

These instructions apply to the active Next.js frontend application.

Follow the root `AGENTS.md` and relevant project documentation.

## Technology Stack

- Next.js 16
- React
- TypeScript
- Tailwind CSS
- NextAuth
- TanStack Query
- Backend for Frontend (BFF)

## Architecture

Preserve the existing feature-based architecture with separated Data and Presentation layers.

### Main Directories

- `app/`: App Router pages, layouts, and route handlers.
- `components/`: Shared UI and layout components.
- `features/`: Feature-specific implementations.
- `lib/`: Shared infrastructure and utilities.
- `providers/`: Application providers.
- `public/`: Static assets.

## Feature Structure

Use the existing Division and Employee modules as architectural references.

```text
features/
└── [feature]/
    ├── data/
    │   ├── repositories/
    │   ├── services/
    │   └── types/
    └── presentation/
        ├── components/
        ├── hooks/
        └── [Feature]Page.tsx
```

Create only the files required by the feature.

## Data Layer

- Define API contracts and domain types.
- Encapsulate API communication.
- Preserve existing repository and service responsibilities.
- Reuse the existing API client.
- Do not introduce a parallel HTTP client or authentication mechanism.
- Do not place presentation logic inside the Data Layer.

## Presentation Layer

- Handle UI rendering and user interaction.
- Use feature-specific hooks for server state.
- Reuse shared UI components.
- Keep feature-specific components inside their feature directory.
- Avoid direct backend API calls from presentation components.

## Server State Management

Use TanStack Query for server state.

- Use feature-specific query key factories.
- Preserve existing query key conventions.
- Use queries for data retrieval.
- Use mutations for data changes.
- Invalidate or update relevant cached queries after successful mutations.
- Handle loading, error, empty, and success states.
- Avoid duplicating server state in local React state unnecessarily.

Use local React state for UI-specific state when appropriate.

## Authentication and BFF

Preserve the existing NextAuth and BFF architecture.

The intended request flow is:

```text
Page / Component
    → Feature Hook
    → Repository / Service
    → Existing API Client
    → Next.js BFF Route Handler
    → Laravel API
```

Inspect the existing implementation to determine the exact repository and service call order.

- Authenticated Laravel requests must use the existing BFF mechanism.
- Reuse existing server-side authentication utilities.
- Do not expose Laravel Sanctum tokens to browser-accessible code or storage.
- Do not bypass the BFF for authenticated backend requests.
- Do not create a separate login or session management system.

## Role-Based UI

The application supports:

- `super_admin`
- `admin`
- `employee`

Preserve existing role-specific pages and layouts.

Reuse the same Data Layer where appropriate instead of duplicating API communication for each role.

Frontend role checks improve user experience but do not replace backend authorization.

## Next.js Conventions

For React and Next.js development, consult `../docs/skills/nextjs-react-lint-fixes.md` when available and verify fixes against the installed Next.js documentation.

- Follow Next.js 16 documentation available in the installed package.
- Use the existing App Router architecture.
- Preserve the existing `proxy.ts` conventions.
- Use Server Components where appropriate.
- Use Client Components when required for hooks, browser APIs, and interactive behavior.
- Do not add `"use client"` unnecessarily.
- Do not use deprecated APIs without a verified compatibility requirement.

## TypeScript

- Preserve strict typing conventions.
- Define feature-specific types in the Data Layer.
- Reuse existing API response and pagination types.
- Avoid unnecessary `any` types.
- Keep request and response types consistent with backend API contracts.

## UI and Styling

- Preserve the existing application design system.
- Reuse shared UI components and layout patterns.
- Maintain responsive layouts.
- Provide clear validation and error feedback.
- Preserve accessibility and keyboard interaction.
- Do not redesign unrelated pages.

## Mock Data and Incomplete Features

- Inspect existing mock data and placeholder implementations.
- Replace mock data with real API integration when required.
- Do not assume that an existing page is fully functional.
- Audit copied files before renaming or deleting them.
- Do not remove mock data still required by unrelated features.

## Validation

Inspect `package.json` before running project commands.

Follow the root validation scope. Run applicable TypeScript checks, ESLint on changed files and targeted tests for affected loading states, error handling, API integration and role-specific behavior. Ikuti aturan browser, screenshot, suite penuh dan build di AGENTS.md akar. Git tetap dikelola pengguna termasuk untuk blok otomatis Next.js.

Report any checks that cannot be executed and their reasons.
