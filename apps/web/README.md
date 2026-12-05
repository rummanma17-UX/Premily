# Premily Web

The web application is Premily's Next.js frontend. It uses the App Router and contains the storefront alongside customer, seller, and administrative interfaces.

## Technology

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Lucide React
- Native Fetch API for HTTP requests

## Source layout

The application is larger than the initial storefront pages. Its main directories are organized as follows:

```text
apps/web/
├── app/
│   ├── [storeSlug]/       # Storefront routes
│   ├── account/           # Customer account area
│   ├── admin/             # Admin routes
│   ├── api/               # Next.js route handlers
│   ├── checkout/          # Checkout pages
│   ├── login/             # Login pages
│   ├── products/          # Product listing and detail routes
│   ├── seller/            # Seller routes
│   ├── global-error.tsx
│   ├── globals.css
│   ├── layout.tsx
│   ├── not-found.tsx
│   └── page.tsx
├── components/
│   ├── admin/
│   ├── badges/
│   ├── cart/
│   ├── checkout/
│   ├── home/
│   ├── orders/
│   ├── product/
│   ├── ui/
│   └── shared components
├── lib/                   # API client and domain utilities
├── public/                # Static assets
├── types/                 # Frontend TypeScript types
├── next.config.ts
└── package.json
```

This is a navigational overview, not a complete file inventory. Follow the route and component imports to understand how a specific screen is assembled.

## Prerequisites and installation

Use Node.js 20.9 or later and pnpm. Install dependencies from the repository root:

```bash
pnpm install
```

## Environment configuration

Copy `.env.local.example` to `.env.local` inside `apps/web/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

`NEXT_PUBLIC_API_URL` is the base URL used by the frontend API helper. Variables prefixed with `NEXT_PUBLIC_` are exposed to browser-side code. Never place private API keys, database credentials, or signing secrets in them.

## Development

Start the app from the repository root:

```bash
pnpm --filter web dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build and lint

```bash
pnpm --filter web build
pnpm --filter web start
pnpm --filter web lint
```

Run `start` only after a successful production build.

## API communication

The shared API helper is in `lib/api.ts`. Inspect its current implementation before depending on details such as request options, cookie handling, error parsing, or caching behavior. The API server must be running and its origin must be allowed by the API's CORS configuration.

The frontend is not an authorization boundary. Protected operations must be authenticated and authorized by the API even when the corresponding UI is hidden.

## Next.js configuration

The current `next.config.ts` enables standalone output, configures a development origin, and sets the Turbopack root to the monorepo root. Review this file when changing local network access or deployment behavior.

## Design prototypes

Static HTML references live in [`Frontend-design-demo/`](Frontend-design-demo/README.md). They are visual references only; they are not part of the Next.js runtime and do not automatically provide working application behavior.

## Development status

The frontend is under active development. Confirm a page's data flow, loading and error states, accessibility, responsive behavior, and API integration in the actual application before treating it as complete.
