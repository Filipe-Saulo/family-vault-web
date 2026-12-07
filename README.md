# Family Vault Web

![CI](https://github.com/Filipe-Saulo/Family-Vault-Web/actions/workflows/ci.yml/badge.svg)

The admin panel of **Family Vault**, a family finance tracker where bills are read by AI and a person always confirms before anything is saved. A React single-page app, restricted to the `Administrator` role, to manage transactions, recurring entries, categories and users, with a financial dashboard. It talks to the [`Family-Vault-Api`](https://github.com/Filipe-Saulo/Family-Vault-Api) (.NET 8, owner of the data and rules) and sits beside the [mobile app](https://github.com/Filipe-Saulo/family-vault-app) (Expo).

| | |
|---|---|
| **Live demo** | [familyvault.filipesaulo.com.br](https://familyvault.filipesaulo.com.br) — read-only demo account `demo@familyvault.filipesaulo.com.br` / `Demo@Vault2026` (also on the login screen) |
| **Video** | [8-minute walkthrough of the app and the panel](https://youtu.be/L8fWF9lsuII) |
| **Case study** | [filipesaulo.com.br](https://filipesaulo.com.br) |

> The demo runs on a free tier that scales to zero: the first request after a quiet period can take a minute or more, then it is fast.

<p>
<a href="docs/screenshots/web-dashboard.jpg"><img src="docs/screenshots/web-dashboard.jpg" alt="Dashboard with income, expenses and balance cards and totals by category" width="270"></a>
<a href="docs/screenshots/web-transactions.jpg"><img src="docs/screenshots/web-transactions.jpg" alt="Transactions table with date, description, category, type, amount and actions" width="270"></a>
<a href="docs/screenshots/web-recurring.jpg"><img src="docs/screenshots/web-recurring.jpg" alt="Recurring transactions table with the day rule, next date and status of each entry" width="270"></a>
</p>

Dashboard, transactions and recurring entries, with the fictional family of the demo account.

```mermaid
flowchart LR
    Browser["Browser"] --> Nginx["Web panel (React build on nginx)"]
    Nginx -->|"/api/* (same origin)"| API["API (.NET 8)"]
    App["Mobile app (Expo)"] --> API
    API --> DB[("Azure SQL")]
    CI["GitHub Actions"] -->|"image to GHCR, OIDC deploy"| Nginx
```

## Highlights

- **Token refresh with a lock across tabs** (`navigator.locks`): a single refresh at a time, even with several tabs open, and concurrent 401s share the same promise
- **Session that survives F5**: the authentication state is read synchronously on the first render, and a network failure during refresh does not log the user out
- **First-party refresh cookie**: the panel calls the API through its own origin (Vite proxy in dev, nginx in production), so the `HttpOnly`, `SameSite=Lax` cookie works in every browser
- **CRUD with a shared hook** (`useCrudMutations`): toasts and cache invalidation in one place
- **Read-only demo account**: a public login that only sees a fictional family, enforced by the API
- **Portuguese and English**, following the browser language with a manual switch; amounts in each user's currency
- **Production container**: non-root nginx image, smoke-tested in CI against a fake API and deployed to Azure Container Apps through OIDC, with no stored cloud secret
- Typed forms with react-hook-form + zod
- **140 Vitest tests** in 23 files, run by CI on every push (measured on 2026-12-07)

## Tech stack

- **Base:** React 19, TypeScript, Vite
- **Routing:** React Router DOM
- **Data fetching:** Axios + TanStack React Query (cache, revalidation, mutations)
- **Forms:** react-hook-form + zod + @hookform/resolvers
- **UI:** Tailwind CSS 4, shadcn/ui (Radix UI + class-variance-authority), lucide-react, next-themes (dark mode)
- **i18n:** i18next
- **Notifications:** sonner
- **Authentication:** JWT (Bearer token) through Axios, jwt-decode to read claims on the client
- **Quality:** ESLint (flat config) + Prettier + Vitest/Testing Library
- **Delivery:** Docker (nginx), GitHub Actions, GitHub Container Registry, Azure Container Apps

## Getting started

Requirements: Node.js >= 20 (the image and CI use 22) and a running instance of the [Family Vault API](https://github.com/Filipe-Saulo/Family-Vault-Api).

```bash
npm install
cp .env.example .env   # dev values; override in .env.local if needed
npm run dev
```

`.env.example` holds the three variables the panel needs; none of them is a secret:

```
VITE_API_URL=/api
VITE_API_PROXY_TARGET=https://localhost:7072
VITE_BASE_PATH_NAME=/
```

In dev the panel calls the API through its own origin: Vite proxies `/api` to `VITE_API_PROXY_TARGET` (default `https://localhost:7072`, self-signed certificate accepted). This is needed because the refresh cookie is `HttpOnly`, `Secure`, `SameSite=Lax` and `Path=/api` (first-party only). If the API runs on its `http` profile, set `VITE_API_PROXY_TARGET=http://localhost:5090`.

In production there is no Vite proxy: whatever serves the build must expose the API at `/api` on the same origin (reverse proxy), otherwise `VITE_API_URL=/api` points nowhere and the `SameSite=Lax` refresh cookie is not sent.

### Commands

```bash
npm run dev        # development server (Vite)
npm run build      # type-check (tsc -b) + production build (vite build)
npm run lint       # ESLint
npm run preview    # preview of the production build
npm test           # Vitest (jsdom + Testing Library), single run
npm run test:watch # Vitest in watch mode
```

## Project structure

```
src/
├─ Pages/            # One page per route; owns filter/pagination state and the React Query calls
├─ components/
│  ├─ <Feature>/      # <Feature>Form.tsx + <Feature>List.tsx per resource (Transactions, Users, Category)
│  └─ ui/             # shadcn/ui primitives; ui/common/ for shared pieces (PageHeader, EmptyState, etc.)
├─ services/          # API calls, one subfolder per resource
├─ schemas/           # zod schemas used with react-hook-form
├─ types/             # TypeScript interfaces (IBaseResponse<T>, IPagedResult<T>, etc.)
├─ contexts/          # AuthContext (authentication state) and AuthRedirector
├─ routes/            # ProtectedRoute
├─ lib/               # Utilities (cn(), API error extraction, React Query client)
├─ api.ts             # Axios instance with JWT interceptors (attach + automatic refresh on 401)
├─ App.tsx            # Application routes
└─ main.tsx           # Entry point (providers: ThemeProvider, QueryClientProvider, BrowserRouter)
```

Every CRUD resource (Transactions, Users, Categories) follows the same pattern: the Page keeps local state (`showForm`, filters, pagination), uses `useQuery` to list and `useMutation` to create/edit/delete, and renders `PageHeader` + `FilterPanel` + `<Feature>List` + `<Feature>Form`. The Dashboard is the exception: read-only, a single summary `useQuery` per period.

## Authentication and permissions

Login by JWT; the token carries the role claim (`Administrator`) and granular permissions (e.g. `ManageTransactions`, `ManageCategories`). The front end decodes these claims once in `AuthContext` and uses them to (a) block administrative routes through `ProtectedRoute`, and (b) hide edit/delete actions the user is not allowed to perform. This is UX only: the real check happens in the API.

The access token stays in `localStorage` (an accepted and documented risk for this project) and the refresh token in an `HttpOnly` cookie that JavaScript cannot read.

## Container (production)

The [`Dockerfile`](Dockerfile) builds the Vite app (`VITE_API_URL=/api`, `VITE_BASE_PATH_NAME=/`) and serves the result on a non-root nginx, on port 8080. The config ([`nginx/default.conf.template`](nginx/default.conf.template)) plays the role of the Vite proxy:

- `/api/*` goes to `API_UPSTREAM` (required environment variable; without it the container does not start), with the path intact, the API's `Host`/SNI (the Container Apps ingress routes by them) and the panel ingress's `X-Forwarded-For`/`-Proto` passed on unchanged: the API trusts 2 hops (`ForwardedHeaders__ForwardLimit=2`). With that value the API must not be reachable directly from the internet (internal ingress), otherwise a forged `X-Forwarded-For` picks the IP the per-IP limit sees. `API_UPSTREAM` is scheme and host only, with no trailing slash (the container refuses to start with a slash or a path). Long timeouts because the API scales to zero, and a body of up to 12 MB for bill uploads.
- Unknown routes fall back to `index.html` (SPA), served with `Cache-Control: no-cache`; `/assets/*` (hashed names) with a one-year, `immutable` cache.
- `/healthz` answers 200 without touching the API, for the container probe.

```bash
docker build -t family-vault-web .
docker run --rm -p 8080:8080 -e API_UPSTREAM=https://<API host> family-vault-web
```

## CI/CD

The workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs lint, tests and build on every push/PR, builds the image and tests the container (SPA fallback, cache headers and `/api` forwarding against a fake API). On push to `main` it publishes `ghcr.io/<owner>/family-vault-web` to the GitHub Container Registry and the `deploy` job updates the Azure Container App through OIDC, with no stored secret.

## License

[MIT](LICENSE)

---

Built by [Filipe Saulo](https://filipesaulo.com.br) as a portfolio project.
