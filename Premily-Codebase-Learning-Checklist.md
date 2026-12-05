# PREMILY — A–Z Codebase Learning Checklist

**Repository:** `rummanma17-UX/Premily`  
**Snapshot inspected:** `main` at `f37a2460b934b59106d092882369c916d2a3a8ef`  
**Purpose:** Track genuine understanding of the codebase—not merely whether a file has been opened.

> The repository will keep changing. This tracker reflects the inspected snapshot; update paths as the project evolves.

## How to use this tracker

Mark a file complete only when you can explain, without copying its implementation:

1. **Responsibility:** What problem does this file solve, and what should it not do?
2. **Connections:** Which files call it, and which files does it depend on?
3. **Data flow:** What enters, what leaves, and what changes in the database or UI?
4. **Failure cases:** What can go wrong? How are validation, authentication, authorization, and errors handled?
5. **Verification:** Which test, route, screen, or command proves your understanding?

For each feature, trace the complete path at least once:

`Browser page/component → frontend data utility → HTTP endpoint → Express route → controller → service → Prisma → PostgreSQL`

Not every operation uses every layer. Follow the actual implementation rather than forcing the pattern onto it.

---

# Phase 0 — Understand the repository before reading application code

## Repository rules and workspace

- [ ] `README.md` — product purpose, stack, local setup, architecture, scripts.
- [ ] `AGENTS.md` — non-negotiable product rules, design rules, workspace constraints.
- [ ] `package.json` — root scripts, npm workspace declaration, package identity.
- [ ] `pnpm-workspace.yaml` — which directories belong to the pnpm workspace and build permissions.
- [ ] `apps/web/pnpm-workspace.yaml` — understand why this second workspace file exists; preserve it.
- [ ] `pnpm-lock.yaml` — learn what the lockfile does; do not read every dependency entry.
- [ ] `apps/api/package.json` — API scripts and runtime/dev dependencies.
- [ ] `apps/web/package.json` — web scripts and runtime/dev dependencies.
- [ ] `.gitignore` — generated output, local environment files, and temporary artifacts.

## Local infrastructure and environment

- [ ] `docker-compose.yml` — PostgreSQL container, ports, volumes, credentials, persistence.
- [ ] `.env.example` — root-level environment variables documented by the project.
- [ ] `apps/api/.env.example` — API environment contract.
- [ ] `apps/web/.env.local.example` — browser-visible API base URL configuration.
- [ ] `.github/workflows/ci.yml` — what CI installs, generates, builds, and tests.

**Phase exit:** [ ] I can explain how the two apps are installed and started, where PostgreSQL runs, and which environment variables each app needs.

---

# Phase 1 — Backend foundation (learn this before feature modules)

## Process startup and Express application

- [ ] `apps/api/src/index.ts` — actual process entry point; how the server starts and reads the port.
- [ ] `apps/api/src/app.ts` — Express construction, middleware order, route mounting, health route, 404 handling, error handler.
- [ ] `apps/api/src/config/env.ts` — Zod environment parsing, defaults, startup failure on invalid configuration.
- [ ] `apps/api/src/lib/prisma.ts` — Prisma Client creation and PostgreSQL driver adapter.
- [ ] `apps/api/src/middleware/auth.ts` — cookie token extraction, JWT verification, account/session lookup, `req.user`, `requireRole`.
- [ ] `apps/api/src/middleware/error-handler.ts` — Zod errors, Prisma errors, HTTP status mapping, fallback 500 response.
- [ ] `apps/api/tsconfig.json` — ESM/NodeNext, strict TypeScript options, output directories.
- [ ] `apps/api/prisma.config.ts` — schema location, migration directory, seed command, datasource URL.
- [ ] `apps/api/scripts/copy-prisma-client.mjs` — why generated Prisma output must be copied during the build.

## Backend runtime concepts to prove you understand

- [ ] Explain the difference between `app.ts` and `index.ts`.
- [ ] Explain why Express middleware order matters (CORS, JSON, cookies, routes, 404, error handler).
- [ ] Explain how `next(error)` reaches the centralized error handler.
- [ ] Explain the difference between authentication (`requireAuth`) and authorization (`requireRole`).
- [ ] Trace a request with no cookie, an invalid token, an inactive user, and an expired/revoked session.
- [ ] Explain why server secrets belong in API environment variables, not `NEXT_PUBLIC_*` variables.

**Phase exit:** [ ] I can draw the complete lifecycle of one HTTP request before it reaches a feature module.

---

# Phase 2 — Database and Prisma (understand the data model before business logic)

- [ ] `apps/api/prisma/schema.prisma` — every model, enum, relation, unique constraint, index, default, and delete behavior.
- [ ] `apps/api/prisma/migrations/` — read migration folders in chronological order; connect each migration to the schema change it applies.
- [ ] `apps/api/prisma/seed.ts` — reference-data seeding, district setup, idempotent `upsert`, disconnect behavior.
- [ ] `apps/api/prisma.config.ts` — revisit how Prisma CLI commands locate schema, migrations, and seed.
- [ ] `apps/api/src/generated/prisma/` — understand that this is generated client output; inspect only when an import/type is unclear, not file-by-file.

## Data-model topics

- [ ] `User`, `Role`, `UserSession`, and `UserAddress`.
- [ ] `Store`, `Brand`, store status, seller verification, Mart status, and seller-owned shipping fields.
- [ ] `SellerSubscription`, `SubscriptionPayment`, and `TrialExtensionRequest`.
- [ ] `Category`, `Product`, variants, product images, stock, and product/store/category relations.
- [ ] `DistrictShipping`, zones, seller rates, and the fallback relationship between platform and seller shipping prices.
- [ ] `Cart` and cart items.
- [ ] `OrderGroup`, `Order`, and `OrderItem`—especially why one checkout can create multiple seller orders.
- [ ] `Payment` and the difference between payment method and payment status.
- [ ] `Review` and review-related relations/status fields.
- [ ] `Campaign` and campaign-product relations.
- [ ] Every `@unique`, `@@unique`, `@index`, `@@index`, `@map`, `@@map`, `onDelete`, and Decimal money field.
- [ ] Trace one important relation from both sides and explain the foreign key.
- [ ] Explain which business rules belong in the database and which need service-level checks.

**Phase exit:** [ ] I can sketch the core entity relationships and explain how checkout data is preserved even if a product or variant changes later.

---

# Phase 3 — Backend feature modules

For every module, read its routes first, then controller, schema, service, and supporting utilities. Trace at least one public operation and one protected operation where applicable.

## Authentication — `apps/api/src/modules/auth/`

- [ ] `auth.routes.ts` — register, login, logout, and current-user endpoints; route protection.
- [ ] `auth.controller.ts` — HTTP input/output and cookie handling.
- [ ] `auth.schema.ts` — registration/login validation and Bangladeshi phone/email rules.
- [ ] `auth.service.ts` — user lookup, password verification/hash, session creation, registration/login/logout logic.
- [ ] `auth.utils.ts` — JWT sign/verify helpers and token payload.
- [ ] Trace registration from Zod validation to Argon2 password hashing to database persistence.
- [ ] Trace login through password verification, session creation, token cookie, and `/api/auth/me`.
- [ ] Trace logout and explain how a server-side session is revoked.

## Account — `apps/api/src/modules/account/`

- [ ] `account.routes.ts` — protected account endpoints.
- [ ] `account.controller.ts` — profile/address request handling.
- [ ] `account.service.ts` — profile and address persistence/ownership checks.
- [ ] Trace a customer updating their profile or address and verify the record is scoped to the authenticated user.

## Categories — `apps/api/src/modules/categories/`

- [ ] `categories.routes.ts` — public category listing and admin-only mutations.
- [ ] `categories.controller.ts` — HTTP boundary and response mapping.
- [ ] `categories.schema.ts` — category create/update validation.
- [ ] `categories.service.ts` — hierarchy, slug, persistence, and category queries.
- [ ] Trace the admin authorization path for create/edit operations.

## Products — `apps/api/src/modules/products/`

- [ ] `products.routes.ts` — public discovery and seller-protected product operations.
- [ ] `products.controller.ts` — request parsing and service calls.
- [ ] `products.schema.ts` — product, variant, image, and update payload validation.
- [ ] `products.service.ts` — product CRUD, public listing, filtering/search/sorting, ownership, stock, variants, images.
- [ ] Trace product creation from seller request through validation and Prisma writes.
- [ ] Trace public product lookup by slug, including what data is selected/returned.

## Stores — `apps/api/src/modules/stores/`

- [ ] `stores.routes.ts` — public storefront endpoints and seller-only `/mine` operations.
- [ ] `stores.controller.ts` — profile/storefront request handling.
- [ ] `stores.schema.ts` — seller profile/store configuration validation.
- [ ] `stores.service.ts` — store ownership, profile updates, publication/status rules, public storefront data.
- [ ] Understand the distinction between seller verification and `isPremilyMart`.
- [ ] Trace how `storeSlug` resolves to a public storefront and its products.

## Shipping — `apps/api/src/modules/shipping/`

- [ ] `shipping.routes.ts` — district listing, rate calculation, seller rate update permissions.
- [ ] `shipping.controller.ts` — shipping request/response handling.
- [ ] `shipping.schema.ts` — destination and seller shipping update validation.
- [ ] `shipping.service.ts` — district reference data and shipping orchestration.
- [ ] `shipping-rate.ts` — pure rate-selection logic and seller/platform fallback behavior.
- [ ] Trace a shipment to the seller's home district and one to a different district.
- [ ] Verify how a multi-store cart is charged shipping separately for each seller.

## Cart — `apps/api/src/modules/cart/`

- [ ] `cart.routes.ts` — authenticated cart endpoints.
- [ ] `cart.controller.ts` — HTTP handling.
- [ ] `cart.schema.ts` — add/update item validation.
- [ ] `cart.service.ts` — database cart operations, variant/stock checks, quantity changes, clear/remove behavior.
- [ ] Trace a cart item from `variantId` to its product, store, price, and stock.

## Orders and payments — `apps/api/src/modules/orders/`

- [ ] `orders.routes.ts` — checkout, order listing/detail, payment proof, seller order actions.
- [ ] `orders.controller.ts` — checkout/order HTTP handling.
- [ ] `orders.schema.ts` — checkout payload and payment-proof validation.
- [ ] `orders.service.ts` — checkout transaction, stock decrement, OrderGroup/Order/OrderItem creation, payments, ownership, status changes.
- [ ] `order-policy.ts` — allowed order status transitions and payment prerequisites.
- [ ] Trace a normal COD checkout end to end.
- [ ] Trace a bKash/Nagad payment-proof submission and verification path.
- [ ] Explain transaction boundaries and how the code prevents overselling or partial checkout writes.
- [ ] Explain why a buyer's multi-store checkout creates an order group plus separate seller orders.
- [ ] Trace customer, seller, and admin authorization for order access/actions.

## Reviews — `apps/api/src/modules/reviews/`

- [ ] `reviews.routes.ts` — public review listing and protected review/reply operations.
- [ ] `reviews.controller.ts` — request handling.
- [ ] `reviews.schema.ts` — rating, review text, and seller-reply validation.
- [ ] `reviews.service.ts` — verified-purchase checks, review persistence, seller reply, rating aggregation.
- [ ] Trace what prevents a user from reviewing a product they did not buy.

## Campaigns — `apps/api/src/modules/campaigns/`

- [ ] `campaigns.routes.ts` — public campaign reads and admin management.
- [ ] `campaigns.controller.ts` — campaign request handling.
- [ ] `campaigns.schema.ts` — campaign and campaign-product validation.
- [ ] `campaigns.service.ts` — campaign lifecycle, product association, dates, sale prices, active state.
- [ ] Trace how a campaign product is exposed to the homepage and how validity dates are enforced.

## Admin — `apps/api/src/modules/admin/`

- [ ] `admin.routes.ts` — admin-only route protection.
- [ ] `admin.controller.ts` — dashboard and management request handling.
- [ ] `admin.schema.ts` — pagination/query validation and mutation validation.
- [ ] `admin.service.ts` — admin data aggregation and moderation/governance operations.
- [ ] Trace one sensitive action (for example, seller verification or Mart status) and identify every permission check.

**Feature-module exit:** [ ] For each feature, I can point to the route, controller, service, schema, Prisma models, frontend caller (if any), and relevant test.

---

# Phase 4 — Frontend foundation and shared data contracts

## Next.js app shell

- [ ] `apps/web/app/layout.tsx` — root layout, fonts, metadata, JSON-LD, header/footer, `children` placement.
- [ ] `apps/web/app/globals.css` — Tailwind v4 setup, theme tokens, typography variables, global reset, utility classes.
- [ ] `apps/web/app/global-error.tsx` — top-level error boundary behavior.
- [ ] `apps/web/app/not-found.tsx` — not-found UI.
- [ ] `apps/web/next.config.ts` — Next.js configuration.
- [ ] `apps/web/tsconfig.json` — TypeScript settings and `@/*` path alias.
- [ ] `apps/web/lib/api.ts` — `apiFetch<T>`, base URL, cookies/credentials, caching, non-2xx handling, 204 handling.
- [ ] `apps/web/types/index.ts` — frontend contracts for products, stores, orders, reviews, campaigns, shipping, pagination.

## Browser-side data/state helpers

- [ ] `apps/web/lib/cart-service.ts` — cart client state, API synchronization, subscriptions/events, loading behavior.
- [ ] `apps/web/lib/store-data.ts` — seller/admin data loading and update helpers.
- [ ] `apps/web/lib/bangladesh-districts.ts` — district reference list and how it is used.
- [ ] `apps/web/lib/district-search.ts` — district filtering/search behavior.
- [ ] `apps/web/lib/delivery-tracking.ts` — order status-to-tracking-step mapping.
- [ ] `apps/web/app/api/orders/tracking/route.ts` — Next.js route handler; understand why this endpoint exists and what it proxies/returns.

## Shared components

- [ ] `apps/web/components/BrandLogo.tsx`
- [ ] `apps/web/components/SiteHeader.tsx` — auth state, navigation, cart interaction.
- [ ] `apps/web/components/SiteFooter.tsx`
- [ ] `apps/web/components/ProductCard.tsx` — product data contract, links, price/discount display.
- [ ] `apps/web/components/ui/RatingStars.tsx`
- [ ] `apps/web/components/DistrictPicker.tsx`
- [ ] `apps/web/components/cart/CartDrawer.tsx`
- [ ] `apps/web/components/badges/MartBadge.tsx`
- [ ] `apps/web/components/badges/VerifiedBadge.tsx`
- [ ] `apps/web/components/badges/DiscountBadge.tsx`

**Phase exit:** [ ] I can explain the Next.js server/client component boundary, the purpose of `children`, how API calls are made, and where frontend types come from.

---

# Phase 5 — Frontend routes, by user journey

## Marketplace discovery

- [ ] `apps/web/app/page.tsx` — root route; how it delegates to `HomePage`.
- [ ] `apps/web/components/home/HomePage.tsx` — homepage composition and server-side data fetches.
- [ ] `apps/web/components/home/HeroSection.tsx`
- [ ] `apps/web/components/home/CategorySections.tsx`
- [ ] `apps/web/components/home/ProductSections.tsx` — product rails, featured/trending products, campaign/flash-sale display.
- [ ] `apps/web/app/products/page.tsx` — catalog query params, filters, pagination, category data.
- [ ] `apps/web/app/products/[slug]/page.tsx` — product detail route and not-found behavior.
- [ ] `apps/web/components/product/ImageGallery.tsx`
- [ ] `apps/web/components/product/ProductBuyBox.tsx` — variant selection, quantity, add-to-cart/buy-now behavior.
- [ ] `apps/web/components/product/DeliveryEstimator.tsx`
- [ ] `apps/web/components/product/ReviewsSection.tsx`

## Seller storefront

- [ ] `apps/web/app/[storeSlug]/page.tsx` — branded seller storefront route, slug resolution, published/active checks.
- [ ] `apps/web/app/[storeSlug]/products/[productSlug]/page.tsx` — product detail within a seller storefront.
- [ ] Trace how seller branding (logo, banner, accent color) reaches the storefront UI.
- [ ] Trace how a product is scoped to the requested store rather than another seller.

## Authentication and customer account

- [ ] `apps/web/app/login/page.tsx` — phone/email login, form state, error/success, redirect behavior.
- [ ] `apps/web/app/account/page.tsx` — profile and address management, auth guard/redirect.
- [ ] `apps/web/app/account/orders/page.tsx` — order history and customer ownership assumptions.
- [ ] `apps/web/components/orders/RealtimeOrderTracker.tsx` — polling/refresh lifecycle and status presentation.
- [ ] `apps/web/lib/delivery-tracking.ts` — connect order statuses to the tracker UI.

## Checkout and payment

- [ ] `apps/web/app/checkout/page.tsx` — cart load, address/phone validation, district selection, shipping calculation, submit flow.
- [ ] `apps/web/components/checkout/MfsPaymentModal.tsx` — bKash/Nagad transaction ID and sender number capture.
- [ ] Trace the complete frontend → API checkout payload and the API response back to the confirmation UI.
- [ ] Verify how COD differs from manual MFS payment proof submission.

## Seller and platform administration

- [ ] `apps/web/app/seller/page.tsx` — seller dashboard composition, data sources, permissions, product/order/store workflows.
- [ ] `apps/web/app/admin/page.tsx` — admin dashboard composition and privileged operations.
- [ ] `apps/web/components/admin/CategoryManagement.tsx` — category CRUD and request/error state.
- [ ] `apps/web/lib/store-data.ts` — trace every seller/admin helper to its API endpoint.

**Phase exit:** [ ] I can narrate the full customer journey (discover → product → cart → checkout → order tracking) and seller journey (onboard/manage store → publish products → fulfill orders).

---

# Phase 6 — Tests, quality gates, and operational confidence

## API tests

- [ ] `apps/api/tests/schema-validation.test.ts` — invalid and valid request payloads.
- [ ] `apps/api/tests/shipping-rate.test.ts` — home-district vs outside-district pricing and fallback.
- [ ] `apps/api/tests/order-policy.test.ts` — legal order transitions and payment prerequisites.
- [ ] `apps/api/tests/security.integration.test.ts` — authentication/authorization integration coverage.
- [ ] `apps/api/INTEGRATION_TESTING.md` — integration-test prerequisites and execution process.

## Frontend tests

- [ ] `apps/web/lib/store-data.test.ts` — store data helper behavior and relevant validation.
- [ ] `apps/web/lib/delivery-tracking.test.ts` — order lifecycle to tracking-step mapping.

## Build and CI

- [ ] `apps/api/package.json` — know exactly what `dev`, `build`, `start`, `seed`, and `test` execute.
- [ ] `apps/web/package.json` — know exactly what `dev`, `build`, `start`, and `lint` execute.
- [ ] `.github/workflows/ci.yml` — identify the required CI gates and what is not currently tested.
- [ ] Run API tests and explain any failure rather than simply rerunning until green.
- [ ] Run the web lint/build and explain warnings/errors.
- [ ] Confirm generated Prisma Client is fresh before relying on generated types.
- [ ] Identify business-critical paths that still lack tests.

**Phase exit:** [ ] I can tell the difference between “the app starts,” “the app builds,” “the tests pass,” and “the behavior is actually production-safe.”

---

# Phase 7 — Design references, documentation, and non-runtime material

These are useful, but do not confuse design prototypes or agent guidance with production application code.

- [ ] `apps/web/Frontend-design-demo/README.md` — understand how prototypes are intended to be used.
- [ ] `apps/web/Frontend-design-demo/productCard.html` — compare design reference with the actual `ProductCard.tsx` implementation.
- [ ] Other `apps/web/Frontend-design-demo/*.html` files — inspect only when a live page/component uses that reference.
- [ ] `apps/api/README.md` — compare its described module list/routes against the current implementation.
- [ ] `apps/web/README.md` — compare its described frontend structure against the current implementation.
- [ ] `apps/api/src/modules/README.md` — compare its module inventory against the current implementation.
- [ ] `AGENTS.md` — revisit product and design rules while reviewing implementation decisions.
- [ ] `apps/api/.agents/skills/` — optional reference material; not part of Premily's runtime feature code.
- [ ] `.aistudio/artifacts/` — optional historical/generated planning artifacts; not part of the normal request lifecycle.
- [ ] `apps/web/public/` — identify assets and find where each important asset is referenced.

**Phase exit:** [ ] I know which files define product behavior, which files are documentation, which are design references, and which are generated/tooling artifacts.

---

# Final mastery checks

Do not call the codebase “understood” just because every checkbox is ticked. Prove it by doing these without an AI-generated walkthrough:

- [ ] Draw the complete architecture: Next.js, Express, Prisma, PostgreSQL, and CI.
- [ ] Draw the authentication/session flow, including the cookie and database session.
- [ ] Draw the product discovery flow from homepage to product detail.
- [ ] Draw cart → multi-store checkout → OrderGroup/Orders/Payments → tracking.
- [ ] Explain seller shipping rates and platform fallback with a concrete district example.
- [ ] Explain store ownership, seller verification, and Premily Mart as three distinct concerns.
- [ ] Add one small feature or bug fix that follows the existing architecture without copying a whole module.
- [ ] Add a test for that change and explain what regression it prevents.
- [ ] Review a request from browser to database and identify every authorization boundary.

## Progress log

| Date | Phase | Files completed | Questions / gaps to revisit |
|---|---|---:|---|
| | | | |
| | | | |
| | | | |

---

# Important findings from the inspected snapshot

1. **The READMEs are not a complete file inventory.** For example, `apps/api/src/app.ts` imports and mounts `accountRouter`, but the API module README's module table omits `account/`. The API README's endpoint table also describes fewer route groups than the current `app.ts` mounts.
2. **The frontend README is behind the implementation.** The current web app has more routes, components, and data helpers than its short directory example shows.
3. **The runtime wiring is authoritative.** When docs disagree with code, begin with `apps/api/src/app.ts`, the actual route files, and the current Next.js `app/` tree; then update the docs when appropriate.
4. **Preserve both workspace YAML files.** `AGENTS.md` explicitly requires the root `pnpm-workspace.yaml` and `apps/web/pnpm-workspace.yaml` to coexist.
5. **Do not spend your first week reading generated/vendor material.** Learn the application source, schema, and tests first. Generated Prisma output and `.agents/skills/` are supporting material, not the core business implementation.
