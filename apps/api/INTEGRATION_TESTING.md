# API integration tests

These tests start the real Express app and use the real Prisma client against PostgreSQL. They create temporary records with unique IDs and remove those records in the suite cleanup hook.

## Safety

Use a **dedicated test database**. The schema preparation command changes the target database schema. Never point `DATABASE_URL` at production or a database containing data you need.

## Run locally (Windows PowerShell)

From the repository root:

```powershell
docker compose up -d postgres
docker compose exec postgres psql -U premily -d postgres -c "CREATE DATABASE premily_test_db;"
$env:DATABASE_URL = "postgresql://premily:premily_dev_password@localhost:15432/premily_test_db?schema=public"
$env:JWT_SECRET = "local-test-secret-that-is-at-least-32-characters"
$env:NODE_ENV = "test"

pnpm --filter api prisma:generate
pnpm --filter api exec prisma db push
pnpm --filter api test
```

The `CREATE DATABASE` command is a one-time setup. If the database already exists, skip that command.

The Compose file maps PostgreSQL to host port `15432`; use that port in the local connection string. GitHub Actions maps its PostgreSQL service to port `5432`.

## What is covered

- Unauthenticated access and role checks for admin endpoints.
- Customer-to-customer order isolation.
- Seller-to-seller order and product ownership isolation.
- Public storefront response privacy for seller verification fields.
- Rejection of inactive accounts even if the caller has a valid signed token.
- Payment-proof ownership, transaction-ID uniqueness, and admin-only payment verification.
- Concurrent checkout against one remaining unit, including database assertions for stock and created order items.

## Test commands

```powershell
pnpm --filter api test
pnpm --filter api test:integration
```

The integration suite is also included in the normal API test command, so CI cannot accidentally skip it.
