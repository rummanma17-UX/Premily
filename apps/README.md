# Applications

Premily is organized as a pnpm workspace. The `apps/` directory contains the independently runnable web and API applications.

## Applications

| Directory | Responsibility | Main technologies |
|---|---|---|
| [`api/`](api/README.md) | HTTP API, authentication, business rules, validation, and database access | Node.js, Express 5, TypeScript, Prisma, PostgreSQL |
| [`web/`](web/README.md) | Storefront and customer, seller, and administrative web interfaces | Next.js App Router, React, TypeScript, Tailwind CSS |

## Install dependencies

Run once from the repository root:

```bash
pnpm install
```

## Run both applications

Start the API in one terminal:

```bash
pnpm --filter api dev
```

Start the web application in another terminal:

```bash
pnpm --filter web dev
```

The API defaults to port `4000`; the web application defaults to port `3000`. Configure the API environment and local database before using backend-dependent features.

## Application boundary

The web application is an HTTP client of the API. The API is responsible for trusted business logic, authorization, validation, and persistence. Do not rely on frontend checks to protect API operations.

Application-specific dependencies, scripts, and environment files belong in each application's directory. Workspace-level configuration and shared commands belong at the repository root.

See the individual READMEs for environment variables, database setup, scripts, and implementation details.
