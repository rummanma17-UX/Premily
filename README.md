# Premily

Premily is a multi-vendor e-commerce platform under active development for the Bangladesh market. The repository contains a Next.js storefront and account interfaces, an Express API, and a PostgreSQL database managed with Prisma.

> **Project status:** Active development. This is not a production-readiness claim. Features, security controls, payment flows, operational processes, and deployment configuration must be tested before real-world use.

## Repository at a glance

| Area | Implementation |
|---|---|
| Web application | Next.js App Router, React, TypeScript |
| API | Node.js, Express 5, TypeScript |
| Database | PostgreSQL |
| Data access | Prisma 7 with the PostgreSQL driver adapter |
| Validation | Zod |
| Authentication | JWT, Argon2, cookie-based sessions |
| Styling | Tailwind CSS |
| Workspace | pnpm |
| Local database | Docker Compose |

## Repository structure

```text
Premily/
├── apps/
│   ├── api/
│   │   ├── prisma/                 # Schema, migrations, and seed script
│   │   ├── scripts/                # Build helpers
│   │   ├── src/
│   │   │   ├── config/             # Environment configuration
│   │   │   ├── lib/                # Shared infrastructure (Prisma)
│   │   │   ├── middleware/         # Authentication and error handling
│   │   │   └── modules/            # Feature-oriented API modules
│   │   └── tests/                  # API tests
│   └── web/
│       ├── app/                    # Next.js App Router
│       ├── components/             # Shared and feature UI
│       ├── lib/                    # API, cart, district, and domain helpers
│       ├── public/                 # Static assets
│       └── types/                  # Frontend types
├── docker-compose.yml              # Local PostgreSQL service
├── package.json                    # Root scripts
├── pnpm-workspace.yaml
└── pnpm-lock.yaml
```

## Prerequisites

- Node.js 20.9 or later
- pnpm (use the version compatible with the lockfile)
- Docker Desktop or another Docker-compatible runtime
- Git

## Local development

Run the following commands from the repository root unless stated otherwise.

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure the API

Copy the API example environment file:

```bash
# Windows PowerShell
Copy-Item apps/api/.env.example apps/api/.env

# macOS / Linux
cp apps/api/.env.example apps/api/.env
```

Review the values in `apps/api/.env`. The local example uses PostgreSQL on host port `15432`, API port `4000`, and a development-only JWT secret. Replace secrets with private values; never commit real credentials.

### 3. Start PostgreSQL

```bash
docker compose up -d
```

The Compose service exposes PostgreSQL on `localhost:15432`.

### 4. Apply database migrations

```bash
pnpm --filter api exec prisma migrate dev
```

### 5. Start the API

```bash
pnpm --filter api dev
```

The API listens on port `4000` by default. Check `GET http://localhost:4000/health` for the health response.

### 6. Configure and start the web application

Copy `apps/web/.env.local.example` to `apps/web/.env.local` and set the API URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Then start the web application:

```bash
pnpm --filter web dev
```

Open [http://localhost:3000](http://localhost:3000).

### 7. Optional development seed

```bash
pnpm --filter api seed
```

The seed script is intended for development data. Inspect `apps/api/prisma/seed.ts` and its reset guard before running it against any database containing data you care about. Do not use demo credentials or fixtures as production data.

## Useful root commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Start the web application |
| `pnpm dev:api` | Start the API |
| `pnpm build` | Build API, then web |
| `pnpm build:api` | Build API |
| `pnpm build:web` | Build web |
| `pnpm lint` | Run web ESLint |
| `pnpm seed` | Run the API seed script |

API test commands are documented in [apps/api/README.md](apps/api/README.md).

## Architecture overview

The web application communicates with the API over HTTP. The API owns server-side business logic, authentication and authorization enforcement, validation, and database access.

The API is organized by business capability under `apps/api/src/modules/`. A module can contain routes, controllers, services, schemas, and supporting utilities. Shared configuration, middleware, and Prisma infrastructure live outside feature modules.

The Prisma schema and migration history are maintained under `apps/api/prisma/`. Treat migrations as the versioned history of database changes; do not edit production data structures by changing only the generated client.

## Documentation

- [Applications overview](apps/README.md)
- [API setup, commands, and architecture](apps/api/README.md)
- [API feature-module conventions](apps/api/src/modules/README.md)
- [Web application setup and structure](apps/web/README.md)
- [Static frontend design prototypes](apps/web/Frontend-design-demo/README.md)

## Commit convention

Use [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<scope>): <short description>
```

Common types:

| Type | Use |
|---|---|
| `feat` | Add functionality |
| `fix` | Correct a defect |
| `docs` | Documentation-only changes |
| `refactor` | Restructure without changing behavior |
| `test` | Add or update tests |
| `build` | Change dependencies or build configuration |
| `ci` | Change automation |
| `chore` | Maintenance |

Prefer concise, imperative descriptions, for example `docs(api): document current route groups`.

## Development principles

- Keep documentation aligned with the implementation, not with planned features.
- Validate untrusted input at system boundaries.
- Enforce authorization on the server; frontend visibility is not an access-control mechanism.
- Preserve important order and payment history in the data model.
- Use database decimal types for monetary values.
- Add tests for success paths, invalid input, missing resources, and unauthorized access.
- Do not describe a feature as production-ready solely because it builds or runs locally.
