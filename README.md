# Premily

Premily is an e-commerce platform in development, focused on the Bangladesh market. The project is built as both a practical software engineering project and a learning journey, with an emphasis on understanding the architecture, implementation, and reasoning behind each feature.

## Project Status

**Active development — not production-ready yet.**

- Backend: Express, TypeScript, PostgreSQL, and Prisma.
- Frontend: Next.js and TypeScript.
- Infrastructure: pnpm workspace and Docker Compose for local PostgreSQL.
- Authentication, shopping cart, orders, products, categories, and administration have dedicated backend modules.

See the application-specific READMEs for current setup instructions and implementation details.

## Tech Stack

| Area | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Express 5, TypeScript, Node.js |
| Database | PostgreSQL 17 |
| ORM | Prisma 7 with PostgreSQL driver adapter |
| Validation | Zod |
| Authentication | JWT, Argon2, HTTP cookies |
| Package management | pnpm workspaces |
| Local database | Docker Compose |

## Repository Structure

```text
Premily/
├── apps/
│   ├── api/                  # Express backend
│   │   ├── prisma/           # Database schema and migrations
│   │   ├── scripts/           # Build helper scripts
│   │   └── src/
│   │       ├── config/        # Environment configuration
│   │       ├── lib/           # Shared infrastructure
│   │       ├── middleware/    # Express middleware
│   │       └── modules/       # Feature-based backend modules
│   └── web/                  # Next.js frontend
│       ├── app/               # App Router pages and layouts
│       ├── components/        # Reusable UI components
│       ├── lib/               # Client-side utilities
│       ├── public/            # Static assets
│       └── types/             # Shared frontend types
├── docker-compose.yml        # Local PostgreSQL service
├── package.json              # Root project configuration
├── pnpm-lock.yaml             # Dependency lockfile
└── pnpm-workspace.yaml        # Workspace configuration
```

## Prerequisites

- Node.js
- pnpm
- Docker Desktop or another Docker-compatible environment
- Git

## Getting Started

### 1. Install dependencies

Run from the repository root:

```bash
pnpm install
```

### 2. Configure the backend

Create `apps/api/.env` and configure:

```env
DATABASE_URL="postgresql://premily:premily_dev_password@localhost:15432/premily_db?schema=public"
PORT=4000
NODE_ENV=development
JWT_SECRET="replace-with-a-random-secret-at-least-32-characters-long"
WEB_ORIGIN="http://localhost:3000"
```

Never commit real secrets. The root `.env.example` documents the frontend/API connection variables as well.

### 3. Start PostgreSQL

From the repository root:

```bash
docker compose up -d
```

The development database is exposed on port `15432` on your host machine.

### 4. Apply database migrations

```bash
pnpm --filter api exec prisma migrate dev
```

Ensure PostgreSQL is running and the backend environment is configured first.

### 5. Start the backend

```bash
pnpm --filter api dev
```

The API uses port `4000` by default. Its health endpoint is available at `/health`.

### 6. Configure and start the frontend

Create `apps/web/.env.local` with:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Then run:

```bash
pnpm --filter web dev
```

The frontend uses port `3000` by default.

### 7. Seed development fixtures safely

The seed script is **non-destructive and additive**. It does not delete existing database records. Existing users, products, categories, orders, payments, stores, and district shipping settings are preserved; demo records are inserted only when their unique identifiers do not already exist.

Run:

```bash
pnpm --filter api seed
```

The script is intended for development fixtures. Do not use its demo accounts or sample orders as real production data.

## Backend Architecture

The backend is organized by feature rather than by technical role.

Each feature module can contain:

- Routes: define HTTP endpoints.
- Controllers: handle HTTP requests and responses.
- Services: contain application and business logic.
- Schemas: validate incoming data.

Shared configuration, middleware, and Prisma infrastructure live outside the feature modules.

The Express application is defined in `apps/api/src/app.ts`, while `apps/api/src/index.ts` starts the server.

## Architecture Principles

- **Feature-based organization:** Related feature logic stays together.
- **Separation of concerns:** HTTP handling, business logic, and validation have distinct responsibilities.
- **Database integrity:** Prisma schema constraints and migrations define database structure and evolution.
- **Accurate order history:** Order items should preserve the relevant purchase-time information.
- **Money representation:** Use decimal database types for monetary values rather than floating-point types.
- **Incremental development:** Features should be implemented, tested, and understood before expanding the system.

## GitHub Commit Message Convention

PREMILY follows the [Conventional Commits](https://www.conventionalcommits.org/) specification to maintain clear, consistent, and meaningful commit history.

### Commit Message Structure

```text
<type>(<scope>): <short description>
```


| Type | Purpose | Example |
|---|---|---|
| `feat` | Introduces a new feature or user-facing functionality. | `feat(cart): add quantity selector` |
| `fix` | Fixes a bug or incorrect behavior. | `fix(auth): resolve token expiration issue` |
| `docs` | Adds or updates documentation. | `docs(readme): update installation guide` |
| `style` | Makes formatting or stylistic changes without affecting code behavior. | `style(web): format login component` |
| `refactor` | Restructures code without changing its external behavior. | `refactor(api): simplify user fetch logic` |
| `perf` | Improves application performance or efficiency. | `perf(db): optimize product lookup query` |
| `test` | Adds, updates, or fixes automated tests. | `test(auth): add login unit tests` |
| `build` | Changes build tools, dependencies, or build configuration. | `build: upgrade React dependency` |
| `ci` | Updates continuous integration or deployment workflows. | `ci: add automated testing workflow` |
| `chore` | Performs routine maintenance that does not directly affect application functionality. | `chore: update gitignore` |

### Commit Message Guidelines

- Use the imperative mood: `add`, `update`, `fix`, `remove` — not `added`, `updated`, or `fixed`.
- Keep the description concise and specific.
- Use lowercase for the type and description.
- Separate the type and description with a colon and a space.
- Use a scope when it helps identify the affected area.
- Avoid vague messages such as `update`, `changes`, or `fix stuff`.
- Use `!` after the type or scope for breaking changes, and explain the change in the commit body.

### Examples

```bash
feat(products): add product filtering
fix(orders): prevent duplicate checkout requests
refactor(api): centralize error handling
test(shipping): cover delivery rate calculation
ci: add PostgreSQL integration tests
```

**Note:** The scope is optional. Breaking changes should be clearly documented following the Conventional Commits specification.

## Documentation

- [Backend documentation](apps/api/README.md)
- [Frontend documentation](apps/web/README.md)
- [Backend module architecture](apps/api/src/modules/README.md)
- [Frontend design prototypes](apps/web/Frontend-design-demo/README.md)

## Development Philosophy

Premily is being developed with two goals: building a maintainable application and understanding the engineering decisions behind it.

The implementation, tests, security controls, and deployment process must be verified as development progresses. A successful local build does not by itself establish production readiness.
