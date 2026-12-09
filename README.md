# AfoByte Personal Investment Tracker (Frontend)

Local, single-user frontend for tracking a long-term investment portfolio. It talks to the
local Python (Flask) backend. There are no accounts, no cloud database, and no multi-user mode.

## Stack

- Next.js App Router (16) + React + TypeScript
- Tailwind CSS
- TanStack Query for server state
- Zustand for sidebar UI state
- Vitest for unit tests, Playwright for e2e

## Pages

- `/dashboard`: portfolio value, allocation, monthly net, recent alerts
- `/portfolio`: holdings, holding upsert, transactions
- `/watchlist`: symbols to follow
- `/alerts`: alert list, create, delete, test notification
- `/journal`: journal entries and summary stats
- `/bookkeeping`: monthly totals and deposit/withdrawal/expense entries
- `/capital-planning`: capital growth simulation
- `/guide`, `/settings`
- `/login`: simple local password gate (see `NEXT_PRIVATE_PASSWORD`)

## Environment

Create `.env.local` in this folder. Never commit it.

| Variable | Required | Purpose |
| --- | --- | --- |
| `UPSTREAM_NEXT_API_BASE_URL` | yes | Base URL of the Python backend, e.g. `http://127.0.0.1:8000`. The Next route handlers under `app/api/v1` forward to it. (`BACKEND_API_BASE_URL` is accepted as an alias.) |
| `INTERNAL_SECRET` | for test notifications | Sent server-side as `x-internal-secret` to `POST /api/v1/alerts/test`. Must match the backend. Never sent to the browser. |
| `NEXT_PUBLIC_API_BASE_URL` | optional | If set, the browser calls this backend URL directly instead of the same-origin `/api/v1` proxy. Leave empty to use the proxy. |
| `NEXT_PRIVATE_PASSWORD` | optional | Password for the local login page. Defaults to a placeholder, so set it. |

## Run locally

1. Start the backend (Python, default port 8000).
2. Set the variables above in `.env.local`.
3. Start the frontend:

```bash
npm install
npm run dev
```

Open http://localhost:3000. The root route redirects to `/dashboard`.

## Validate

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
npm run test:e2e   # needs a running app and the Playwright browsers
```

## Structure

```
app/(platform)/   authenticated pages (shared shell in layout.tsx)
app/api/          Next route handlers: auth + passthrough proxies to the backend
components/       layout shell, shared UI primitives, query state (loading/empty/error)
modules/          feature panels, one folder per page
hooks/            TanStack Query hooks per domain
services/api/     typed HTTP clients for backend endpoints
lib/              envelope helpers, upstream proxy, error-code messages, formatting
constants/        navigation and market options
stores/           Zustand UI store
tests/            Vitest unit tests and Playwright e2e
```

## API surface used by the frontend

All routes return the envelope `{ success, data, meta }` or `{ success: false, error: { code, message, details }, requestId }`.
The UI maps error codes to readable messages in `lib/api-errors.ts`.

- `GET|POST /api/v1/portfolio`, `GET /api/v1/portfolio/analytics`
- `GET|POST /api/v1/portfolio/transactions`
- `GET /api/v1/bookkeeping/reports?period=monthly`, `GET|POST /api/v1/bookkeeping/entries`
- `GET|POST|DELETE /api/v1/watchlist`
- `GET|POST /api/v1/journal`, `GET /api/v1/journal/stats`
- `POST /api/v1/capital-planning/simulate`
- `GET|POST /api/v1/alerts`, `DELETE /api/v1/alerts/{id}`, `POST /api/v1/alerts/test`
