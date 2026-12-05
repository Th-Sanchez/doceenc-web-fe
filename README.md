# doceenc-web

Frontend of the Doceenc system: a small web app that lets a home bakery owner track ingredient prices,
recipe costs and product margins. It talks to [`doceenc-core-api`](https://github.com/Th-Sanchez/doceenc-core-api) (Spring Boot).

**Stack:** React 19 · TypeScript · Vite · React Router · TanStack Query · Tailwind CSS v4 ·
shadcn/ui-style components · React Hook Form + Zod · `openapi-typescript` / `openapi-fetch` ·
Vitest + Testing Library + MSW.

## Getting started

Requires Node 22.12+.

```bash
npm install
npm run dev        # http://localhost:5173, proxies /api to http://localhost:8080
```

Start the backend with its `dev` profile first (see its README). In development the browser only talks
to the Vite origin and Vite forwards `/api` to the backend, so the session cookie is same-origin and no
CORS setup is needed.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with the API proxy |
| `npm test` | Runs the test suite once (`npm run test:watch` for watch mode) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run build` | Typechecks and builds to `dist/` |
| `npm run api:sync` | Downloads the OpenAPI contract from a running backend and regenerates the types |

## API contract and types

The backend is the source of truth for the API. `openapi/openapi.json` is a snapshot of its contract and
`src/api/schema.d.ts` is generated from it (do not edit by hand). When the backend changes:

```bash
# backend running with the dev profile
npm run api:sync
```

Commit both files together with the code that uses the change.

## How authentication works

The API uses a server-side session identified by an `HttpOnly`, `SameSite=Strict` cookie, so the frontend
never handles a token.

- On load the app calls `GET /api/v1/auth/me`: 200 shows the app, 401 shows the login page.
- Every request is sent with `credentials: "include"`. Requests that change state also send the
  `X-Requested-With` header, which the API requires as CSRF protection (see `src/api/client.ts`).
- A 401 on any other request means the session ended: the app drops the user and redirects to login.
- API errors carry a stable `code`; user-facing texts live in `src/i18n/messages.ts`.

## Configuration

Build-time variables (public, they end up in the bundle):

| Variable | Default | Meaning |
|---|---|---|
| `VITE_APP_NAME` | `Doceenc` | Name shown in the UI and the page title |
| `VITE_API_BASE_URL` | empty | API origin. Empty = same origin. In production with separate origins, e.g. `https://api.example.com` |

In production the frontend and the API must share the same site (for example `app.example.com` and
`api.example.com`) so the `SameSite=Strict` cookie is sent.

## Project layout

```
.
├── .github/workflows/ci.yml
├── openapi/openapi.json        # Snapshot of the backend OpenAPI contract
├── scripts/sync-api.mjs        # Syncs openapi.json and regenerates schema.d.ts
└── src/
    ├── api/                    # openapi-fetch client, generated schema.d.ts, types & error helpers
    ├── app/                    # Lazy AppRoutes and QueryClient setup
    ├── assets/                 # Static illustrations and icons
    ├── auth/                   # LoginPage, RequireAuth, session & password mutations
    ├── components/             # Shared UI primitives (ui/), Chip, Pagination, ErrorBoundary, Toaster
    ├── features/
    │   ├── categories/         # Ingredient & recipe categories modal and queries
    │   ├── customers/          # Customer catalog, form, archive/restore
    │   ├── dashboard/          # Overview cards, deliveries, receivables and monthly metrics
    │   ├── ingredients/        # Ingredient catalog, price adjustment and price history chart
    │   ├── orders/             # Order list, URL filters, simulation, detail, lifecycle & payments
    │   ├── products/           # Product pricing, labor cost, margin simulation and catalog
    │   ├── recipes/            # Recipe book, technical sheet and live cost simulation
    │   └── settings/           # Global margin targets, hourly labor rate and password change
    ├── i18n/                   # Centralized Portuguese UI texts and API error messages
    ├── layout/                 # Responsive AppLayout shell and routeMeta
    ├── lib/                    # Decimal helpers, formatting, toasts and shared hooks
    ├── pages/                  # NotFoundPage
    └── test/                   # Vitest/MSW setup, domain mocks and viewport helpers
```
