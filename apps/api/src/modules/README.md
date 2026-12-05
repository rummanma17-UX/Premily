# API Feature Modules

This directory groups API code by business capability. The goal is to keep the routes, validation, request handling, and business operations for a feature close together instead of scattering them across global controller, service, and route directories.

## Current modules

| Directory | Responsibility |
|---|---|
| `account/` | Authenticated account and profile operations |
| `admin/` | Administrative workflows |
| `auth/` | Registration, login, and authentication flows |
| `campaigns/` | Campaign and promotion operations |
| `cart/` | Shopping cart operations |
| `categories/` | Product category operations |
| `orders/` | Checkout and order lifecycle operations |
| `products/` | Product catalog and product management |
| `reviews/` | Product review operations |
| `shipping/` | Shipping and delivery-rate operations |
| `stores/` | Seller stores and store management |

These names describe the current module boundaries. They do not imply that every workflow is complete or that every endpoint is public.

## Typical module layout

A module may look like this:

```text
feature/
├── feature.routes.ts
├── feature.controller.ts
├── feature.service.ts
├── feature.schema.ts
└── feature.utils.ts
```

The exact files vary by feature. Add a layer when it clarifies a real responsibility; do not create empty files just to make every module look identical.

### Routes

Declare HTTP methods and paths, connect handlers, and attach middleware that applies to the route. Keep route definitions focused on HTTP composition.

### Controllers

Translate HTTP requests into service calls and translate results or errors into HTTP responses. Controllers should not become the home for complex business rules.

### Services

Implement business workflows and coordinate persistence through Prisma. This is generally where domain rules, transaction boundaries, and multi-step operations belong.

### Schemas

Define and validate the shape of untrusted request data at the API boundary. Validation does not replace authorization or business-rule checks.

### Utilities

Hold feature-local helper logic that is reused within that feature. Move code into shared infrastructure only when it is genuinely shared across features.

## Request lifecycle

```text
HTTP request
    |
    v
Express middleware
    |
    v
Feature route (+ route-level authorization)
    |
    v
Controller
    |
    v
Service / domain rules
    |
    v
Prisma client
    |
    v
PostgreSQL
    |
    v
Controller response
```

The exact path depends on the endpoint. Some handlers may be simpler, but the boundaries should remain understandable.

## Shared code outside modules

- `src/config/`: environment and application configuration.
- `src/lib/`: shared infrastructure such as the Prisma client.
- `src/middleware/`: cross-feature middleware such as authentication and centralized error handling.
- `src/app.ts`: application-wide middleware and router mounting.

## Adding or changing a feature

1. Find the closest existing module and follow its conventions.
2. Define the endpoint and request contract.
3. Validate incoming data before using it.
4. Enforce authentication, ownership, and role permissions on the server where required.
5. Put business rules and multi-step persistence logic in the service layer.
6. Use database constraints and transactions where correctness requires them.
7. Test successful behavior, invalid input, missing resources, and unauthorized access.
8. Update the relevant documentation when route contracts or module responsibilities change.

Prefer explicit, testable responsibilities over rigidly enforcing a file template.
