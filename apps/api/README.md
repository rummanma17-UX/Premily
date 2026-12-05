# Premily API

The API is the server-side application for Premily. It exposes HTTP endpoints for account, catalog, cart, order, store, shipping, review, campaign, and administrative workflows. It is built with Express 5 and TypeScript and persists application data in PostgreSQL through Prisma.

> The API is under active development. A mounted route is not proof that every operation, authorization rule, edge case, or integration is production-ready.

## Technology

- Node.js and TypeScript (ES modules)
- Express 5
- PostgreSQL
- Prisma 7 and `@prisma/adapter-pg`
- Zod
- JWT and Argon2
- `tsx` for development and test execution

## Source layout

```text
apps/api/
├── prisma/
│   ├── migrations/              # Versioned database migrations
│   ├── schema.prisma            # Database schema
│   └── seed.ts                  # Development seed script
├── scripts/
│   └── copy-prisma-client.mjs   # Build-time generated-client copy
├── src/
│   ├── config/                  # Environment configuration
│   ├── lib/                     # Shared infrastructure (Prisma client)
│   ├── middleware/              # Authentication and error handling
│   ├── modules/
│   │   ├── account/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── campaigns/
│   │   ├── cart/
│   │   ├── categories/
│   │   ├── orders/
│   │   ├── products/
│   │   ├── reviews/
│   │   ├── shipping/
│   │   └── stores/
│   ├── app.ts                   # Express configuration and route mounting
│   └── index.ts                 # HTTP server entry point
└── tests/                       # API tests
```

## Prerequisites

- Node.js 20.9 or later
- pnpm
- Docker-compatible runtime for the local database

Install workspace dependencies from the repository root:

```bash
pnpm install
```

## Environment configuration

Copy `apps/api/.env.example` to `apps/api/.env` and review each value:

| Variable | Purpose |
|---|---|
| `PORT` | HTTP server port (defaults to the example's `4000`) |
| `NODE_ENV` | Runtime environment |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used for JWT signing and verification |
| `WEB_ORIGIN` | Allowed web origin(s); the application parses a comma-separated list |

Never commit `.env` files or real secrets. Values prefixed with `NEXT_PUBLIC_` belong to the web application, not the API.

## Database setup

The repository's Compose configuration starts the local PostgreSQL service. Run from the repository root:

```bash
docker compose up -d
```

Apply pending development migrations:

```bash
pnpm --filter api exec prisma migrate dev
```

The Prisma schema is `apps/api/prisma/schema.prisma`; migration history is in `apps/api/prisma/migrations/`. Review migration changes before applying them to a shared or production database.

## Development and build commands

Run from the repository root:

| Command | Purpose |
|---|---|
| `pnpm --filter api dev` | Run the API with `tsx watch` |
| `pnpm --filter api build` | Generate Prisma Client, compile TypeScript, and copy generated client output |
| `pnpm --filter api start` | Run the compiled server |
| `pnpm --filter api prisma:generate` | Generate Prisma Client |
| `pnpm --filter api seed` | Run the seed script |
| `pnpm --filter api test` | Run the configured API test suite |
| `pnpm --filter api test:integration` | Run the security integration test |

The build script's client-copy step is tied to the current Prisma generator output and compiled layout. Revisit it if either changes.

## Application entry points

- `src/index.ts` imports the Express application and starts listening on the configured port.
- `src/app.ts` configures CORS, JSON parsing, cookie parsing, feature routers, the health endpoint, 404 handling, and the error handler.
- `src/config/env.ts` centralizes environment parsing and validation.
- `src/lib/prisma.ts` provides the shared Prisma client.
- `src/middleware/` contains cross-cutting request middleware.
- `src/modules/` contains feature-specific API code.

## HTTP route groups

The route prefixes below are mounted in `src/app.ts`:

| Prefix | Module / responsibility |
|---|---|
| `/api/auth` | Authentication |
| `/api/account` | Account operations |
| `/api/categories` | Category operations |
| `/api/products` | Product catalog |
| `/api/cart` | Shopping cart |
| `/api/orders` | Orders and checkout-related operations |
| `/api/admin` | Administrative operations |
| `/api/shipping` | Shipping operations |
| `/api/reviews` | Product reviews |
| `/api/stores` | Store and seller operations |
| `/api/campaigns` | Campaigns and promotions |
| `/api/me` | Current authenticated user (protected endpoint) |

Health check:

```http
GET /health
```

Successful response:

```json
{ "status": "ok" }
```

The route table documents mount points, not every nested endpoint or its access requirements. Check the relevant route and service files for the current contract.

## Feature-module convention

A feature module commonly separates:

- **Routes** (`*.routes.ts`): endpoint definitions and route-level middleware.
- **Controllers** (`*.controller.ts`): HTTP request/response handling.
- **Services** (`*.service.ts`): business operations and persistence workflows.
- **Schemas** (`*.schema.ts`): request validation.
- **Utilities**: supporting logic when a feature needs it.

Not every module must contain every file. See [the module architecture guide](src/modules/README.md).

## Tests

The API package currently configures tests for shipping rates, order policies, schema validation, and security integration. Run:

```bash
pnpm --filter api test
```

Integration tests may require a correctly configured database and environment. Read the test setup before running them against a non-disposable database.

The current seed script upserts Bangladesh district-shipping reference records. It does not create demo marketplace records or delete existing data.

## Operational cautions

- Keep secrets out of source control and browser-exposed environment variables.
- Treat authentication and authorization as server-side responsibilities.
- Review transaction boundaries, stock updates, payment verification, and order state transitions carefully.
- Back up data before running destructive database or seed operations.
- Verify migrations, tests, logging, rate limiting, and deployment configuration before production use.
