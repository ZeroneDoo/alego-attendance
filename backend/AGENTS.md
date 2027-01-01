# AGENTS.md — Laravel Backend

## Scope

These instructions apply to the Laravel backend application.

Follow the root `AGENTS.md` and relevant project documentation.

## Architecture

Preserve the existing layered architecture:

- `app/Classes/`: Shared classes and API response helpers.
- `app/Http/Controllers/API/`: API controllers.
- `app/Http/Requests/`: Request validation.
- `app/Http/Middleware/`: Middleware and access control.
- `app/Interfaces/`: Repository contracts.
- `app/Repositories/`: Repository implementations.
- `app/Models/`: Eloquent models and relationships.
- `app/Services/`: Reusable application services.
- `app/UseCases/`: Application-specific business logic.
- `app/Providers/`: Dependency injection and service bindings.

## Architectural Responsibilities

### Controllers

- Keep controllers thin.
- Receive requests and delegate business operations.
- Use existing response conventions.
- Avoid unnecessary business logic inside controllers.

### Form Requests

- Validate incoming request data.
- Reuse existing validation conventions.
- Never trust unvalidated client input.

### Use Cases

- Orchestrate application-specific business operations.
- Enforce relevant business rules.
- Coordinate repositories and services.
- Manage database transactions when required.

### Repositories

- Implement repository interfaces.
- Handle database queries and persistence.
- Reuse Eloquent relationships.
- Avoid HTTP-specific responsibilities.

### Services

- Encapsulate reusable application functionality.
- Reuse existing services before introducing new ones.

### Models

- Define relationships, casts, and model configuration.
- Follow existing database naming conventions.
- Avoid unrelated application orchestration.

## Dependency Injection

Use the existing repository interfaces and dependency injection conventions.

Register new repository bindings in the existing service provider when required.

Do not introduce a parallel repository or dependency injection system.

## API Conventions

- Inspect existing routes before creating new endpoints.
- Reuse `ApiResponseClass` and existing response conventions.
- Preserve documented API contracts.
- Use appropriate HTTP status codes.
- Return consistent validation errors.
- Support pagination and filtering where required.

## Authentication and Authorization

- Preserve Laravel Sanctum authentication.
- Enforce role-based access through backend authorization.
- Validate ownership of employee-specific resources.
- Never trust employee IDs or role values supplied by the client as proof of authorization.
- Prevent unauthorized access to other employees' data.

## Database Rules

- Use Laravel migrations for schema changes.
- Preserve existing data and relationships.
- Use transactions for related database operations.
- Enforce uniqueness and integrity at the database level where appropriate.
- Review foreign key dependencies before modifying tables.
- Jangan reset database aplikasi. Migrasi development manual kecuali diizinkan khusus. Uji hanya pada database terisolasi terverifikasi. Migrasi destruktif dan operasi produksi termasuk seeder memerlukan persetujuan eksplisit.

## File Uploads

- Validate file type and size.
- Reuse existing storage conventions.
- Handle file cleanup when database operations fail.
- Protect sensitive employee photos and documents.
- Reuse the existing attendance photo service when applicable.

## Activity Logging

Reuse the existing `ActivityLogService` for operations that require audit logging.

Never include passwords, authentication tokens, or other secrets in activity logs.

## Existing Implementation

Before creating a new controller, repository, interface, service, or use case:

1. Inspect existing implementations.
2. Determine whether the required functionality already exists.
3. Extend or reuse existing functionality where possible.

Do not refactor an entire module merely because its current structure differs from another module.

## Validation

Follow the root validation scope. Check changed PHP files with `php -l` and select affected unit and integration tests by file or filter. Include authorization and data integrity cases when affected. Reserve the full suite for explicit requests.

Report any checks that cannot be executed and their reasons.
