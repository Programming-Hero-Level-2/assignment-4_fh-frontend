# AGENTS.md — FoodHub frontend (multivendor food ordering)

Conventions for this Next.js App Router codebase. Read this before editing UI.

## Stack

- **Next.js 16.1.6 (App Router only)** + **React 19.2.3**, TypeScript 5 (`strict: true`).
- Path alias: `@/*` → `src/*` (use it everywhere; no deep `../../` chains).
- **Tailwind CSS v4** via `@tailwindcss/postcss` — there is **no `tailwind.config.*`**. Theme lives in `src/app/globals.css`.
- **shadcn/ui** (`style: new-york`, base color `neutral`, CSS variables, lucide icons) generated into `src/components/ui`. Primitives come from **radix-ui** and **@base-ui/react**; do not add another component library.
- Forms: `react-hook-form` + `@hookform/resolvers` + `zod`. Toasts: `sonner`. Theme: `next-themes` (class strategy, `defaultTheme="light"`). Charts: `recharts`. Carousel: `embla-carousel-react`. Drawers: `vaul`. Command palette: `cmdk`.
- Package manager: **npm** — use `npm run …` / `npx …` for every command. `pnpm-lock.yaml` and `pnpm-workspace.yaml` are in the repo, but `pnpm` is not installed in this environment, so `pnpm lint` simply fails. Ignore the README's yarn/bun instructions. Do not delete the lockfiles or hand-edit them; if `npm install` is genuinely needed, it writes a `package-lock.json` — mention that in the handoff entry.

## Routing

Route groups decide the shell — keep new pages inside the right group:

| Path | Shell |
| --- | --- |
| `src/app/(home)/` | public landing + restaurant browsing (`Header`/`Footer`) |
| `src/app/(customer)/` | customer area (`Header`, `Footer`, `CartDrawer`) |
| `src/app/(auth)/auth/*` | split-screen auth layout |
| `src/app/provider/` | provider dashboard (`Sidebar`, onboarding gate via `getProvider()`) |
| `src/app/admin/` | admin dashboard (`Sidebar`, currently mock data) |

- Pages are **async Server Components** that `await searchParams` (it is a `Promise` in Next 16) and pass plain data into a `*-client` / `*ClientView` component.
- Route-local subcomponents live in a `_components/` folder next to `page.tsx` (auth routes do this).
- Deep-linkable UI state goes in the URL (`?page=`, `?search=`, `?status=`), never in component state alone.

## Styling and design tokens

- Utility-first Tailwind with `cn()` from `@/lib/utils` (`clsx` + `tailwind-merge`) for conditional classes. No CSS Modules, no styled-components, no inline style objects.
- Brand tokens (already wired to shadcn vars in `globals.css`): primary `#e21b70` (also `--ring`), accent `#fdf2f8` with `#e21b70` foreground, `--radius: 0.625rem`, neutral oklch greys.
- Brand-only helpers exist as utilities: `brand-gradient`, `brand-gradient-subtle`, `text-brand`, `bg-brand`, `border-brand`, `scrollbar-hide`, `scrollbar-thin`.
- Prefer semantic classes: `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border`, `bg-muted/30`, `text-primary`. Never hardcode `text-white` on primary surfaces where `text-primary-foreground` fits.
- Dark mode is mandatory: every surface needs a `dark:` counterpart when it uses a literal color. Use `dark:` (not `[data-theme]`).
- Visual conventions: `rounded-xl`/`rounded-2xl` cards with `border bg-card shadow-sm`, page sections wrapped in `<Container>` (`max-w-7xl px-4 sm:px-6 lg:px-8`), page rhythm `space-y-6`, headings `text-2xl font-bold` + `text-sm text-muted-foreground` subtitle.
- Status colors are centralized per page as `Record<OrderStatus, string>` maps — reuse the existing pattern instead of inventing new palettes.
- Responsive: mobile-first; grids `grid-cols-1 sm:grid-cols-2 xl:grid-cols-4`; side panels become sheets/drawers on mobile (`HomeMobileFiltersSheet` is the reference).

## Component architecture

- `src/components/ui/**` — generated shadcn primitives. **Treat as vendored**: only touch them to fix a demonstrable bug.
- `src/components/shared/**` — cross-feature pieces (`Container`, `Header`, `Footer`, `AppModal`, `DataTable`, `LoadingButton`, `SubmitButton`, form field kit under `shared/form/`).
- `src/components/modules/<domain>/**` — feature modules (`auth`, `home`, `provider/meals`, `provider/categories`, `provider/profile`) with `components/`, `hooks/`, `lib/`, constants. **This is the preferred home for new features.**
- `src/components/customer/**` — customer-domain components.
- One component per file, named export, `PascalCase`; files are `kebab-case.tsx` inside `modules/**` and mix `PascalCase.tsx` under `customer/**` and `provider/**` (follow the neighbours in the folder you touch).
- Add `ComponentName.displayName = 'ComponentName'` for non-default exports (consistent in shared/form and module components).
- Server by default. Add `'use client'` only for state, effects, event handlers, or browser APIs — and push it to the leaf.

## State and data fetching

- **No React Query, Redux, or Zustand.** Do not introduce one without asking.
- Global client state = React Context + `useReducer` (`src/store/cart-context.tsx`, persisted to `localStorage` under `fh-frontend-cart`). Expose via a typed hook that throws outside its provider.
- Server data: call `src/services/*` directly from Server Components; normalize the API envelope inside the service (`{ code, success, message, data }`) so components receive plain typed models.
- Mutations: call the service from a `'use client'` handler, `toast.success`/`toast.error`, then `router.refresh()`. Feature-local re-fetch hooks (e.g. `use-provider-categories.ts`) use `useState` + `useEffect` + a `refreshToken` counter and a request-id guard for stale responses.
- Auth: `httponly` `access_token` cookie set by `services/auth`; read server-side with `getAccessToken()`, forward via `getAuthHeaders()` (Bearer). Guards live in layouts (`provider/layout.tsx` renders the onboarding gate when `getProvider()` returns `null`).
- Build URLs with `buildUrlWithQuery()` / `buildRestaurantDetailsPath()` from `src/utils/url.ts`.
- Types: shared entities in `src/types/index.ts`, domain types in `src/types/<domain>/index.ts`. Services may extend base types (e.g. `ProviderMeal extends MenuItem`).

## Forms

- `useForm` + `FormWrapper` (`shared/form/FormWrapper.tsx`) wrapping shadcn `<Form>`; submit through `form.handleSubmit`.
- Use the shared field kit (`TextField`, `TextInputField`, `SelectField`, `TextareaField`, `CheckboxField`, `SwitchField`, `MultiSelectField`, `ImageUploadField`) instead of hand-rolling `FormField`.
  - **The kit has two live APIs. Never mix them in one form.** `TextField`, `SelectField`, `TextareaField`, `CheckboxField`, `SwitchField`, `MultiSelectField` read `useFormContext()` and accept **no `control` prop** — they only work under `FormWrapper`. `TextInputField` and `ImageUploadField` take `control={form.control}` explicitly and work with or without `FormWrapper`.
  - Dominant convention: `FormWrapper` + context-based fields (`TextField` for inputs) — used by all auth forms, customer profile, provider profile, meals and categories. `TextInputField` is used by the admin pages and a few dashboard modals (≈20 sites). **Match whatever the file you are editing already imports**; do not convert one style to the other.
  - Passing `control` to a context-based field is a hard type error and is the largest contributor to the tsc baseline: `provider-meal-form-modal.tsx:115`, `provider-category-form-modal.tsx:100`, `admin/cuisines/page.tsx:206`, `admin/restaurants/page.tsx:184,192`.
- Validation: `zod` + `zodResolver` for auth/registration; `rules={{ required, minLength, validate }}` for dashboard modals. Show errors via `FormMessage` (the kit already sets `aria-describedby`).
- Modal forms: `AppModal` + `<form id="...">` in `FormWrapper` + `LoadingButton type="submit" form="..."` in the footer; reset on close.
- Submitting a mutation: keep the modal open on failure, show `toast.error`, and re-throw so `LoadingButton` resets.

## Loading, empty, and error states

- Route-level `loading.tsx` and skeleton components (`RestaurantCardSkeleton`, `ProviderMealsPageSkeleton`, `profile-skeleton`) — use shadcn `<Skeleton>`, matching the final layout's dimensions.
- Empty states: dashed `rounded-2xl` card + icon + short copy + primary CTA (`ProviderMealsEmptyState`).
- Errors: `src/app/error.tsx` is the global boundary and `src/app/provider/meals/error.tsx` the only route-level one; use inline error cards/banners for recoverable fetch failures and `sonner` toasts for mutation failures. There is no `not-found.tsx` yet — add one only if the task needs it.

## Accessibility baseline

- Every icon-only control needs `aria-label`; dialog/sheet titles always provided (shadcn requires it); form controls always paired with `Label`/`FormLabel`; interactive elements are `button`/`Link` (never clickable `div`); respect visible focus via `outline-ring/50` base styles.

## Commands (verification)

```bash
npm run dev           # next dev → http://localhost:3000
npm run lint          # eslint flat config (next core-web-vitals + typescript)
npm run build         # next build (also type-checks route props)
npx tsc --noEmit      # standalone typecheck (no typecheck script exists)
```

### The baseline is red — measure before and after

Both checks already fail on `main`. Measured 2026-11-27 on a clean tree:

- `npx tsc --noEmit` → **38 errors across 12 files** (39 before the provider-orders fix below): `admin/{cuisines,restaurants,users}`, `category/[slug]/page.tsx`, `data/mock-data.ts`, `hooks/use-home-restaurant-filters.ts`, `types/cuisine/index.ts`, `app/provider/meals/page.tsx`, `modules/home/*`, `components/modules/home/home.constants.ts`, and 6 call sites that pass `control={…}` to a context-based form field.
- `npm run lint` → **3 errors / 26 warnings**. The errors are `components/customer/OrderDetailsModal.tsx:161` and `components/shared/ThemeToggle.tsx:12` (`setState` inside an effect) plus `components/ui/sidebar.tsx:611` (`Math.random` during render).

Rules that follow:

- **Never report "lint/typecheck pass" from an exit code** — it is already non-zero for reasons unrelated to your change. Report before/after counts and show that the files you touched add nothing (`npx eslint <paths>`, `npx tsc --noEmit` and diff against the known list).
- Do not repair baseline errors in an unrelated task; that turns a 10-line diff into a repo-wide rewrite.
- **No unit or E2E test suite exists** (no vitest/jest/playwright/cypress, zero test files). Never claim tests pass. Verify with tsc/lint plus a manual visit to the changed route under `npm run dev`.
- `npm run build` is the only check that validates Next 16 route prop types (e.g. `searchParams` being a `Promise`); `tsc` alone misses it.
- Env: services need `NEXT_PUBLIC_BASE_URL` (backend root, no trailing slash). `.env` is gitignored — never print its values, and never add `.env.example` keys you haven't confirmed.

## Golden references (copy these patterns)

1. **Provider meals module** — `src/components/modules/provider/meals/` + `src/app/provider/meals/page.tsx`: server page parses `searchParams` → typed client view → small presentational components + `lib/{types,meal-utils,query-params}.ts`. Best example of the URL-state + modal + `router.refresh()` flow.
2. **Provider meal form modal** — `provider-meal-form-modal.tsx`: `AppModal` + `FormWrapper` + shared fields + `LoadingButton`, dirty-state guarding, `reset()` on close. **Copy the structure, not every prop:** it passes `control={control}` to `TextareaField`, which is one of today's tsc errors.
3. **Home page + filters** — `src/app/(home)/page.tsx`, `HomeDesktopFiltersSidebar`, `hooks/use-home-filter-query-params.ts`: Suspense-wrapped async section with a skeleton fallback and all filter state in the URL.
4. **Customer orders split** — `src/app/(customer)/orders/page.tsx` + `orders-page-client.tsx`: the cleanest server→client split in the repo. Server page awaits the service, narrows the envelope, derives pagination and a selected order from `searchParams`, and hands plain props to a `'use client'` view that owns the table, status badges and details modal. Its only flaw is the `searchParams` typing noted below.
5. **Provider orders (2026-11-27)** — `src/app/provider/orders/page.tsx` + `src/components/provider/order/{OrderDataTable.tsx,lib/order-utils.ts}`: the pattern for an endpoint whose payload casing is uncertain — normalize once in `lib/`, keep the client view prop-driven, render an inline error card when `success` is false. Status changes call the `updateProviderOrderStatus` server action (`PATCH /{id}/status`, body `{ status }`, **uppercase** payload) then `toast` + `router.refresh()`, mirroring `updateMealAvailability`; cancellation reuses it with `CANCELLED` through the destructive `OrderCancelDialog` confirm, and is only offered while `canCancelOrder(status)` (not for delivered/cancelled orders). Pagination is server-side via `?page=`: `getProviderOrders({ page, pageSize })` builds the query with `buildUrlWithQuery`, the page awaits `searchParams`, and the table reuses `components/customer/Pagination` + `hooks/use-pagination` exactly like provider meals. Page size is **8** (same as provider meals) — with 10 it hid the pager for a provider holding exactly 10 orders. The API does **not** clamp `page`: `/provider/orders?page=2` on a 1-page result returns an empty `orders` array with `currentPage: 2`, so the page component detects `orders.length === 0 && currentPage > pagination.totalPages` and refetches the last real page. The status tabs are URL state (`?status=PLACED`, uppercase API enum) and are sent to the API, so they filter across pages; `src/components/provider/order/lib/query-params.ts` + `hooks/use-provider-orders-query-params.ts` mirror the meals `lib/query-params` + query-param hook split. Search is URL state too (`?search=`), but the endpoint has **no** text-search param, so the server page pulls the whole status-filtered set in one capped request (`MAX_SEARCH_ROWS = 200`) and matches locally across all pages — do not send `search`/`name` to the API and assume they work. `handleResetFilters` clears `status`, `search` and `page` in one `router.replace`, and the "Reset filters" button only renders while `hasActiveFilters` (or the input holds un-debounced text). Every filter write runs inside `startTransition`, and the hook returns its `isFiltering` pending flag, which the table uses to swap `DataTable` for `components/provider/order/OrderTableSkeleton` (skeleton rows matching its columns) — no `loading.tsx` and no overlay, so the tabs and search box stay in place. Pager clicks go through `usePagination`, which wraps its `router.replace` in a transition and returns `isPageChanging`; the table shows the same skeleton while `isFiltering || isPageChanging`, and provider meals ORs `isPageChanging` into its `isLoadingMeals` for its grid skeleton. `components/customer/Pagination` takes an optional `disabled` prop (default off for its other callers) and both provider views pass `isPageChanging`, so the pager can't start a second navigation mid-transition, and the status tabs + "Reset filters" button take `disabled={isFiltering}` (tabs keep `aria-pressed`) so a second filter navigation can't queue up either. The search input stays enabled deliberately, and its toolbar comes from the shared `components/shared/ProviderFilterBar` (`ProviderFilterBar` + `ResetFiltersButton`) used by the meals and categories filter bars too: `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`, search at `w-full sm:max-w-sm` with a clear (X) button shown only while there is text, right-hand controls in `gap-3 sm:ml-auto`. **The X button is disabled while a filter navigation is pending (`isFiltering`), matching the tabs, reset button and pager — this prevents the double-clear bug where the first click rewrites the same URL in-flight.** Forward status changes are guarded by `OrderStatusConfirmDialog` (an `AppModal` like `OrderCancelDialog`): the row button and the detail modal only set `statusTarget`, and `handleAdvanceStatus` runs after confirmation. Do not call the status PATCH directly from a button. `services/order/index.ts` is `'use server'`, so it may only export async functions — putting a class or const there 500s the page even though `tsc` passes — and a custom error thrown from a server action loses its type at the client boundary, so failures come back through the `{ success, code, message }` return envelope (`STALE_ORDER_STATUS_CODES` in `lib/order-utils.ts` drives the refresh-and-close path). Both status PATCH call sites also hold a synchronous `useRef` guard, since state updates cannot stop a same-tick double click. Query writes compose on `intentRef` (not raw `useSearchParams`), and every control that writes the URL — tabs, reset, X, pager — must be disabled while `isFiltering`, otherwise a click during a pending navigation writes a stale URL. Search fetches at most `MAX_SEARCH_ROWS` (200) orders; when the status-filtered total exceeds that, the page passes `truncatedSearchAt` so the table can say older orders were not searched. Orders passes `onSearchClear` so clearing skips the 300 ms debounce; the status tab row uses `gap-3` to match. Do not re-copy that markup into a fourth view — extend the shared component instead. The provider status union is `placed → preparing → ready → delivered`; `delivering` is gone because the API enum has `READY`.

## Verified API facts (probed 2026-11-27)

- Demo logins live in `src/app/(auth)/auth/login/_components/QuickCredentials.tsx` (customer / provider / admin). Log in with `POST {BASE}/auth/login` to get `data.accessToken`, then send `Authorization: Bearer …`; to server-render authed pages with `curl`, send the `access_token` cookie (the `/provider` layout short-circuits to `<ProviderProfileGet />` without a token).
- `GET /provider/orders?page=&pageSize=` → `{ code, message, data: { orders, pagination, links }, success }`. `pagination` is exactly `PaginationType`, and `totalItems` is the **global** total, not the page length. Order fields: `orderNumber`, `totalAmount` (a string), `customerName`, `deliveryAddress`, `status` in UPPERCASE, `items[].menuItem.name`.
- `GET /provider/orders` honours `page`, `pageSize` and `status` (uppercase enum `PLACED | PREPARING | READY | DELIVERED | CANCELLED`) and **silently ignores every other param** — `search`, `name`, `keyword`, `orderNumber`, `filter[...]` all return the unfiltered list, so search must stay client-side.
- `PATCH /{id}/status` is the real provider status route (a bogus id answers `404 Order not found`; `PATCH /orders/{id}/status` and `/provider/orders/{id}/status` answer `404 Route not found`). `DELIVERING` and `PLACED` are rejected with `500 invalid_value`; `PREPARING`, `READY`, `DELIVERED`, `CANCELLED` are accepted.

## Known fragile / legacy areas (avoid as templates)

- `src/app/admin/**` — `'use client'` pages, partly `mock-data`-backed, with no auth guard. Treat the area as an unimplemented prototype and do not model new features on it.
- `src/data/mock-data.ts` — legacy seed data; new features must use `src/services/*`. It is imported by `admin/{page,orders,restaurants,users}`, `category/[slug]`, `provider/page.tsx`, `RestaurantDetailsView` and `home.constants.ts` — all of which therefore render fake rows.
- `src/app/admin/page.tsx` and `src/app/provider/page.tsx` — full-page `'use client'` dashboards with hardcoded statistic cards and `recharts` charts over mock series. Not a template for anything data-backed.
- `admin/layout.tsx` — `'use client'`, hardcoded "Grace Kim" super-admin identity, no auth guard whatsoever.
- `src/app/provider/meals/page.tsx` — leftover `console.log`s, commented-out error branch, and `getProviderMeals()` returns a union (`{ meals } | { code, success }`) that is accessed without narrowing.
- `src/app/(customer)/orders/page.tsx` — types `searchParams` as a sync object though Next 16 passes a `Promise`; the home page shows the correct `await props.searchParams` pattern.
- `src/services/provider/index.ts` — verbose logging including the access token; returns raw shapes. Don't replicate.
- Duplication to be aware of: `types/index.ts` (`Restaurant`, `Order`) vs `types/provider`, `types/order` — several call sites reference properties that exist on only one of them (`priceRange`, `categories`), which is why `mock-data.ts` cannot typecheck; `TextField` vs `TextInputField`; `SubmitButton` (base-ui props) vs `LoadingButton` (shadcn props).
- Fonts: root layout exports `--font-geist-sans`/`--font-geist-mono`, but `@theme` maps `--font-sans` to `'Geist'` and no element applies `font-sans`. Treat the font wiring as unresolved rather than "working".
- 32 `console.log` calls remain across `src` (mostly services). Don't add more; leave existing ones alone unless the task is cleanup.

## Working agreements

- Do not refactor outside the requested scope; do not swap libraries or restyle whole pages opportunistically.
- Keep server/client boundaries intact: never import `next/headers` or `cookies()` into a client component.
- After finishing a change, append a context entry to `docs/HANDOFF.md` (format described there) so the next session can resume without re-reading the repo.
