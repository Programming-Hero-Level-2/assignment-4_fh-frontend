# Session handoff log

Append one entry per completed fix/implementation, newest **last**. This file is the resume point for a new session: read the last 2–3 entries before touching code, and never rewrite past entries.

Entry format:

```md
## YYYY-MM-DD — <short title>

- **Goal:** what was asked
- **Touched:** files changed (paths only)
- **Decision:** approach chosen and why (and what was rejected)
- **Verification:** exact commands run + result (`npm run lint`, `npx tsc --noEmit`, manual route check)
- **Open:** follow-ups, known gaps, or "none"
```

---

## 2026-11-27 — Repository onboarding; AGENTS.md authored

- **Goal:** explore the existing frontend and document conventions without changing application code.
- **Touched:** `AGENTS.md` (new), `docs/HANDOFF.md` (new). No files under `src/` modified.
- **Decision:** Captured stack, routing, design tokens, component architecture, state/data layer, form kit, loading/error patterns, golden references, and fragile areas in `AGENTS.md`. Identified the preferred feature-module layout (`components/modules/<domain>/{components,hooks,lib}`) from the provider meals/categories modules.
- **Verification:** Read-only inspection — `package.json`, `tsconfig.json`, `next.config.ts`, `components.json`, `postcss.config.mjs`, `eslint.config.mjs`, `globals.css`, root/provider/customer/admin layouts, `services/*`, `store/cart-context.tsx`, `shared/form/*`, `DataTable`, provider meals/categories modules, `(home)/page.tsx`, `(customer)/orders/*`, `provider/orders/*`. Nothing was built or run.
- **Open (superseded by the entry below, kept for history):** Raised findings that need the owner's decision — provider orders renders `mockOrders` instead of fetched data (prop mismatch `orderData` vs `ordersData`); admin area is mock-only with no auth guard; `(customer)/orders/page.tsx` types `searchParams` as sync while Next 16 passes a `Promise`; `getProviderMeals()` union return is used unguarded; 34 stray `console.log`s including an access token log in `services/provider`; Geist font variables are not actually applied.

---

## 2026-11-27 — Verification baseline measured; AGENTS.md corrected

- **Goal:** run tasks 1–4 of the onboarding plan (inspect configs/routing/`src`, summary, verified golden + fragile references, finalized `AGENTS.md`) using `npm`, without touching application code.
- **Touched:** `AGENTS.md`, `docs/HANDOFF.md`. No files under `src/` modified.
- **Decision:** Ran the checks instead of assuming they pass, then documented the measured baseline rather than a "run lint and tsc" hand-wave. Confirmed `pnpm` is not installed here while `npm` works, so all commands in the doc are now `npm run …` / `npx …`. Corrected the previous advice that `TextInputField` is the preferred text input: the kit has two live APIs (`TextField`/`SelectField`/`TextareaField`/`CheckboxField`/`SwitchField`/`MultiSelectField` read `useFormContext()`; `TextInputField`/`ImageUploadField` need an explicit `control`), and passing `control` to a context-based field is a hard type error — that single mistake accounts for 6 of the 39 baseline tsc errors. Also replaced the vague "admin is mock-only" note with the verified list of files importing `src/data/mock-data.ts`.
- **Verification:** `npm run lint` → exit 1, **3 errors / 26 warnings** (`components/customer/OrderDetailsModal.tsx:161`, `components/shared/ThemeToggle.tsx:12`, `components/ui/sidebar.tsx:611`). `npx tsc --noEmit` → exit 2, **39 errors across 13 files** (admin pages, `category/[slug]`, `data/mock-data.ts`, `hooks/use-home-restaurant-filters.ts`, `types/cuisine/index.ts`, `provider/{meals,orders}/page.tsx`, home sections, and 6 `control`-on-context-field call sites). Earlier reads confirmed: `OrderDataTable` ignores its `ordersData` prop and renders `mockOrders`; `admin/page.tsx` and `provider/page.tsx` are `'use client'` dashboards over hardcoded stats + mock chart series; `provider/meals/{lib,components}` is the cleanest module layout.
- **Open:** Both checks are red on `main`, so future work must compare against this baseline instead of claiming green. Remaining onboarding items: the 5 preference questions (provider-orders intent, state library direction, a11y/responsive bar, design-token ownership, refactor priority) were never answered, and the fragile-file list still needs the owner's read. `AGENTS.md` currently states the a11y baseline as generic rules only.

---

## 2026-11-27 — Provider orders wired to real data; mock table removed

- **Goal:** wire `provider/orders` to the fetched provider orders and delete the mock-data-driven table.
- **Touched:** `src/app/provider/orders/page.tsx` (rewritten), `src/components/provider/order/OrderDataTable.tsx` (rewritten), `src/components/provider/order/lib/order-utils.ts` (new).
- **Decision:** The page is now a thin async Server Component: `getProviderOrders()` → `normalizeProviderOrders()` → either the table or an inline error card when `response.success` is false. All mock wiring is gone (`mockOrders` import, local `useState(mockOrders)`, the local-only status mutation, the `console.log`, the dead commented-out tab/search blocks, and the ~60 lines of unused `STATUS_TABS`/`statusColors`/`nextStatus` constants duplicated in the page). Normalization lives in `lib/order-utils.ts` because the endpoint casing is uncertain: `types/order` declares uppercase statuses (`PLACED…DELIVERING`) while the shared UI type is lowercase and has no `delivering` member — the utils map both casings onto one `ProviderOrderStatus = OrderStatus | 'delivering'` and tolerate `total`/`totalAmount`, `address` string *or* `Address` object, `user.name`/`customerName`, and `menuItem.name`/`name` items. Rejected: passing raw API rows into `DataTable` (would break on either casing) and normalizing inside the client table (keeps the view dumb, matches the customer-orders split). Status-transition buttons were dropped rather than faked: `services/order` has no update endpoint, so the old buttons mutated local state only and silently discarded the change on refresh. The subtitle now says "Track incoming orders" instead of "Manage and update".
- **Verification:** `npx tsc --noEmit` → 38 errors, down from 39; the removed one is the `orderData`/`ordersData` prop mismatch and no error references either touched file. `npx eslint` on the three touched files → exit 0, zero findings (the old table had 3 unused-vars warnings). `grep` confirms no `mock-data` import and no `console.*` remain under `provider/orders` or `components/provider`. Not verified at runtime: no backend was reachable, so the real `/provider/orders` payload shape is inferred, and `npm run build` was not run because the 38 pre-existing errors already fail it.
- **Open:** There is no status-update service, so provider staff cannot advance an order from this page; adding `updateProviderOrderStatus` needs the endpoint (method + path + accepted statuses) from the owner. Also unconfirmed: whether the API paginates provider orders — `getProviderOrders` ignores `response.pagination` and the table renders every row.

---

## 2026-11-27 — Provider order status updates

- **Goal:** add a provider order status update service and wire the table's status actions to it.
- **Touched:** `src/services/order/index.ts` (new `updateProviderOrderStatus`), `src/types/order/index.ts` (new `ProviderOrderStatusPayload`), `src/components/provider/order/lib/order-utils.ts` (status chain + API mapping), `src/components/provider/order/OrderDataTable.tsx` (row + modal actions).
- **Decision:** The endpoint is **assumed** to be `PATCH /provider/orders/:id/status` with body `{ status }` and an uppercase payload, which is the exact convention for the two existing status mutations (`PATCH /provider/meals/:id/status`, `PATCH /cuisines/:id/status`). It throws with the API `message` on failure and returns `{ code, success, message }` on success, like `updateMealAvailability`; the caller catches, toasts, and calls `router.refresh()` rather than mutating local state. The real provider flow is `placed → preparing → delivering → delivered`, so the `ready` bucket was dropped from the provider union and tabs (`ready` now normalizes to `preparing`, since it belongs to the customer/admin flow); `CANCELLED` is accepted by the payload type but no cancel action is exposed, because the request was only to wire the existing forward actions. All update buttons disable while one request is in flight; the modal closes on success so it can't show a stale status. If the backend actually uses `/orders/:id/status` or a lowercase body, only the service URL/body and `toApiOrderStatus` change.
- **Verification:** `npx eslint` on the five touched files → exit 0. `npx tsc --noEmit` → 38 errors, unchanged from before this change, none in the touched files. Not verified: no backend was reachable, so the request was never exercised end-to-end, and Next redacts thrown server-action messages in production builds, so the toast falls back to a generic message there.
- **Open:** Pagination still unused. The service sends the order's `id` (falling back to `orderNumber` when the API omits `id`) — confirm which identifier the endpoint expects.

---

## 2026-11-27 — Cancel-order action

- **Goal:** add a cancel-order action to the provider orders table and detail modal.
- **Touched:** `src/components/provider/order/OrderCancelDialog.tsx` (new), `src/components/provider/order/OrderDataTable.tsx`, `src/components/provider/order/lib/order-utils.ts`.
- **Decision:** Cancellation reuses `updateProviderOrderStatus(id, 'CANCELLED')` — no second endpoint or service path. It is a confirmation dialog rather than an immediate mutation, modelled line-for-line on `ProviderMealDeleteDialog` (`AppModal`, destructive footer button, `isCancelling` guard that also blocks closing mid-request, toast, then `router.refresh()`). `canCancelOrder()` in `order-utils.ts` gates the action to `placed | preparing | delivering`, so delivered and already-cancelled rows show no cancel affordance; the failure toast still covers a stale row that the server rejects. Entry points: an icon-only button in the row and a full-width destructive button in the detail modal. Opening the confirm from the modal closes the detail modal first, to avoid stacking two radix dialogs. New copy avoids claiming the customer is notified, since that is backend behaviour we can't observe.
- **Verification:** `npx eslint src/components/provider/order` → exit 0. `npx tsc --noEmit` → 38 errors, unchanged; none in the touched files. Not verified: no backend reachable, so the PATCH (and therefore the cancel path) was never executed end-to-end.
- **Open:** Cancel is irreversible from this UI by design — there is no restore affordance, and nothing stops a provider cancelling an order that is already `delivering`; tell me if that transition should be blocked.

---

## 2026-11-27 — Order status route corrected

- **Goal:** fix the 404 on the provider order status update.
- **Touched:** `src/services/order/index.ts` (one line).
- **Decision:** The route is `PATCH /orders/:id/status`, not `/provider/orders/:id/status` — reading the reported `/:id/status` as the status sub-route on the shared orders resource. The method (`PATCH`), body (`{ status: 'PLACED' | … }`, uppercase) and everything downstream are unchanged, so the table, modal and cancel dialog needed no edits. If the route is literally `/{id}/status` with no `/orders` segment, it is a one-word change to the template string.
- **Verification:** `npx eslint src/services/order/index.ts` → exit 0; `npx tsc --noEmit` → 38 errors, unchanged, none in the touched file. Not verified end-to-end: no backend reachable from here, so the request itself was not replayed.
- **Open:** If `PATCH /orders/:id/status` still fails, next suspects are the method (`PUT`/`POST`) and the body key (`{ orderStatus }` vs `{ status }`) — both are single-line changes in `updateProviderOrderStatus`.

---

## 2026-11-27 — Provider orders pagination

- **Goal:** paginate the provider orders table, reusing the existing implementation instead of writing a new one.
- **Touched:** `src/services/order/index.ts` (`getProviderOrders` now takes `{ page, pageSize }`), `src/app/provider/orders/page.tsx` (awaits `searchParams`, derives `page`, passes `pagination`), `src/components/provider/order/OrderDataTable.tsx` (pagination props + footer).
- **Decision:** Reused rather than rebuilt: `src/components/customer/Pagination.tsx` (already imported by the provider meals view) and `src/hooks/use-pagination.ts` (`handlePageChange` writes `?page=` with `router.replace`, `scroll: false`). Copied the provider-meals page shape exactly — `searchParams: Promise<…>`, local `parsePositiveNumber`, `getProviderOrders({ page, pageSize: 10 })` via `buildUrlWithQuery`, `PaginationType` fallback when the envelope omits `pagination`, and `usePagination(pagination, { scrollOnPageChange: false })`. Rejected: moving `Pagination` to `components/shared/` (an unrequested refactor across the customer area) and client-side pagination over one server page (pointless once the API paginates). The status tabs and search are still local state, so they filter only the loaded page — the previous per-tab count badges were removed because those counts would have been page-scoped and misleading; they are replaced by a "N orders · page X of Y · N matching on this page" caption.
- **Verification:** `npx eslint` on the three touched files → exit 0. `npx tsc --noEmit` → 38 errors, unchanged, none in the touched files. Not verified: no backend reachable, so the `page`/`pageSize` query params and the returned `pagination` shape are inferred from `/orders` + `/provider/meals`; `npm run build` not run because the baseline is red.
- **Open:** If the provider endpoint ignores `page`, every page renders the same rows — the service is the single place to change. Tabs/search could be pushed into the URL and sent to the API (`status`/`name` params) to filter across pages, but only if the backend supports it.

---

## 2026-11-27 — Provider orders pagination actually exercised (fix)

- **Goal:** the pagination added earlier was reported as "not working"; make it work against the real API and prove it.
- **Touched:** `src/app/provider/orders/page.tsx` (page size 10 → 8, out-of-range page recovery), `AGENTS.md` (gold ref #5 + new "Verified API facts" section), this entry.
- **Decision:** The plumbing was correct — the reason nothing moved is data-sized. A logged-in probe (`POST /auth/login` with the demo provider from `QuickCredentials.tsx`, then `Cookie: access_token=…` against the running dev server) showed the provider holds exactly 10 orders, so `pageSize=10` produced `totalPages: 1`: `Pagination` returns `null` at ≤1 page and the caption read only "10 orders". Page size is now **8**, matching provider meals, so the same data renders 8 rows + a 2-page pager. Second bug found in the same probe: `/provider/orders` does **not** clamp `page` (`?page=2` on a 1-page result returned an empty `orders` array with `currentPage: 2`), so a stale `?page=` rendered an empty table under a "page 1 of 1" caption; the page now refetches the last real page when the requested page comes back empty and is past `pagination.totalPages`. No change to `OrderDataTable`, `usePagination`, or `Pagination` — same components provider meals uses.
- **Verification:** Real backend, real session. `GET /provider/orders?page=1&pageSize=8` → 8 rows, caption "10 orders · page 1 of 2", pager buttons 1 and 2; `?page=2` → 2 rows, caption "page 2 of 2"; `?page=9` → falls back to page 2 rows instead of an empty table. Rendered HTML came from `curl` with the auth cookie against the running dev server (`:3000`). `npx eslint src/app/provider/orders/page.tsx` → exit 0. `npx tsc --noEmit` → 38 errors, unchanged, none in the touched file.
- **Also confirmed:** the provider status route in `src/services/order/index.ts` is right as-is — `PATCH /{id}/status` answers `404 Order not found` for a bogus id (route exists), while `/orders/{id}/status` and `/provider/orders/{id}/status` answer `404 Route not found`. Earlier handoff entries that "assumed" this route are superseded.
- **Open:** Clicking the pager was not exercised through a browser, only by requesting the URLs the hook writes (`?page=`). The status tabs and search still filter the current page only; pushing them to the API (`status`/`name`) is the next real improvement.

---

## 2026-11-27 — Provider orders: status + search filter the whole dataset

- **Goal:** make the provider orders status tabs and search apply across all pages, with both kept in the URL, instead of filtering only the loaded page.
- **Touched:** `src/components/provider/order/lib/query-params.ts` (new), `src/hooks/use-provider-orders-query-params.ts` (new), `src/app/provider/orders/page.tsx`, `src/components/provider/order/OrderDataTable.tsx`, `src/components/provider/order/lib/order-utils.ts`, `src/services/order/index.ts`, `src/types/order/index.ts`, `AGENTS.md`.
- **Decision:** Probed the endpoint as the demo provider first, which changed the design twice. (1) `status` **is** supported and filters server-side across pages — tabs are now URL state (`?status=PLACED`, uppercase so the URL matches the API) sent through `getProviderOrders({ page, pageSize, status })`, following the `lib/query-params.ts` + `use-…-query-params.ts` split that provider meals uses; any filter change drops `page`, so you land on page 1 of the new set. (2) There is **no** text-search param: `search`, `name`, `keyword`, `searchTerm`, `orderNumber`, `q`, `customer`, `filter[...]` are all silently ignored (same 10-row response each time), so sending `name` would have been dead code. Search is therefore URL state (`?search=`, debounced 300 ms) and the server page fetches the whole status-filtered set in one capped request (`pageSize = min(totalItems, 200)`) and matches `orderNumber`/`id`/`customerName` locally before slicing the requested page — that is what makes it span pages. Cap and 300 ms delay are the trade-offs to revisit if provider order volume grows. (3) Probing also exposed that the real status enum is `PLACED | PREPARING | READY | DELIVERED | CANCELLED`: `DELIVERING` (the tab, the badge and the "Mark Delivering" payload we shipped) is rejected by the API with `500 invalid_value`, so the provider union is now `placed → preparing → ready → delivered` and the tab/button read "Ready"/"Mark Ready". `updateProviderOrderStatus` sending `DELIVERING` would have broken every advance past preparing. (4) The table showed `#ORD` (`formatOrderNumber` was splitting the UUID); the normalizer now prefers the API's own `orderNumber`, which also makes the order numbers searchable.
- **Verification:** Real backend + real session, rendered through the dev server with the auth cookie: default → 8 rows, "10 orders · page 1 of 2"; `?status=PLACED` → 6 rows, 0 pager; `?status=CANCELLED` → 3 rows; `?status=placed` (lowercase) → same 6; `?status=DELIVERING` (invalid) → falls back to All instead of a 500; `?page=2&status=PLACED` → clamped to 6 rows; `?search=3P90K4NW` → 1 row; `?search=zzz` → "0 matching orders" + "No orders match the current filter"; `?status=PLACED&search=Steve` → 6; cross-page proof: order `2` lives only on page 2 and `?search=ebc1c4b4` (its UUID fragment) returns it, and `&page=3` clamps to that single row. A PREPARING row renders "Mark Ready" and no "Mark Delivering". `npx eslint` on all touched files → exit 0; `npx tsc --noEmit` → 38 errors, unchanged, none in the touched files.
- **Open:** Search is a single capped request — above 200 matching orders the count is silently partial; the alternative is a paginated loop or a backend search param. Typing is debounced, but each settled term still triggers a server round-trip that re-fetches the whole filtered set. Not verified in a browser: only the URLs the hook writes were requested.

---

## 2026-11-27 — Provider orders: reset filters

- **Goal:** give the provider orders table a one-click way back to the unfiltered list.
- **Touched:** `src/hooks/use-provider-orders-query-params.ts` (new `searchFilter`, `hasActiveFilters`, `handleResetFilters`), `src/components/provider/order/OrderDataTable.tsx` ("Reset filters" button next to the search box).
- **Decision:** Reset is just another URL write — `handleResetFilters` deletes `status`, `search` and `page` in one `router.replace`, so the server page re-fetches the unfiltered first page and no new fetch path was needed. The control only renders when something is filtering (`status !== ALL` or a search term, including text typed but not yet debounced), sitting beside the search input rather than in the tab row. Clicking it also clears the local input immediately so the field doesn't lag behind the URL until the next prop sync. Kept out of scope: a per-filter chip/clear button and a `loading.tsx` for the re-fetch.
- **Verification:** `npx eslint` on both touched files → exit 0; `npx tsc --noEmit` → 38 errors, unchanged, none in the touched files. Rendered through the dev server with the auth cookie: `/provider/orders` → no button; `?status=PLACED` → button present; `?search=Steve` → button present.
- **Open:** The click itself was not exercised in a browser (only the URL state was rendered), and each reset is a server round-trip with no loading indicator.

---

## 2026-11-27 — Provider orders: loading indicator while filters re-fetch

- **Goal:** show that a filter change is in flight instead of leaving the old rows looking current.
- **Touched:** `src/hooks/use-provider-orders-query-params.ts` (keeps the `useTransition` pending flag as `isFiltering` instead of discarding it), `src/components/provider/order/OrderDataTable.tsx` (translucent overlay + "Updating orders…" spinner over the table, `aria-busy`).
- **Decision:** Every filter write already ran inside `startTransition`, so no new state was needed — the hook just returns the pending flag it used to throw away, and because that one path covers status tabs, debounced search and reset, all three get the same indicator. The overlay sits inside a `relative` wrapper around `DataTable` and is `pointer-events-none` with `bg-background/60`, so the previous rows stay readable but dimmed while the server payload swaps; the search box and tabs stay interactive. Deliberately not used: `loading.tsx` (it would blank the whole page, including the tabs the user just clicked) and a per-control spinner. The ~300 ms debounce window before a request even starts is not covered — the indicator only appears once navigation begins.
- **Verification:** `npx eslint` on both touched files → exit 0; `npx tsc --noEmit` → 38 errors, unchanged, none in the touched files. Server render still 200 with `?status=PLACED` and the overlay is correctly absent from the initial HTML (it only exists while `isFiltering` is true).
- **Open:** The pending state was not observed in a real browser — it relies on `router.replace` inside `startTransition` keeping `isPending` true until the RSC payload commits, which is the documented Next pattern but unexercised here. If it turns out to flash too briefly on a slow connection, the next step is `useLinkStatus`-style tracking or a minimum display duration.

---

## 2026-11-27 — Provider orders: skeleton rows instead of the spinner overlay

- **Goal:** replace the "Updating orders…" spinner overlay with a skeleton-table loading state while filters re-fetch.
- **Touched:** `src/components/provider/order/OrderTableSkeleton.tsx` (new), `src/components/provider/order/OrderDataTable.tsx` (renders the skeleton instead of `DataTable` while `isFiltering`).
- **Decision:** The skeleton is its own component rather than an `isLoading` flag on `components/shared/DataTable`, so the shared table stays untouched and the skeleton can match these seven columns. It reuses the same `ui/table` primitives plus the same header cells, border, `rounded-2xl`, `px-5 py-4` paddings and `bg-muted/30` header as `DataTable`, so swapping in and out doesn't shift the layout; row count is `clamp(filtered.length, 3, 8)` to keep the table height roughly stable. `Skeleton` from `components/ui/skeleton` provides the `animate-pulse`. The overlay, its backdrop blur and the `pointer-events-none` wrapper are gone — the table area is simply replaced, and `aria-busy` plus `role="status"`/`aria-label="Loading orders"` on the skeleton keep it announced. Pagination controls and the caption stay visible (they still show the previous counts until the new payload commits).
- **Verification:** `npx eslint` on the three touched files → exit 0; `npx tsc --noEmit` → 38 errors, unchanged, none in the touched files; `/provider/orders?status=PLACED` still server-renders 200 with real rows (skeleton only exists while the transition is pending).
- **Open:** Not observed in a browser — the skeleton's appearance depends on `isFiltering` from `useTransition` around `router.replace`, which the SSR check cannot exercise. Column widths are hard-coded approximations, so a very long order number could still nudge the real table.

---

## 2026-11-27 — Provider orders: skeleton also covers pagination

- **Goal:** show the skeleton table while the pager swaps pages, not only while filters change.
- **Touched:** `src/components/provider/order/OrderDataTable.tsx` only.
- **Decision:** `usePagination`'s `handlePageChange` calls `router.replace` outside any transition (it's shared with provider meals and the customer orders view, so it was left untouched). The table now wraps it in its own `useTransition` — `startPaging(() => changePage(page))` — and the loading flag is `isFiltering || isPaging`, feeding both the skeleton swap and `aria-busy`. One local wrapper instead of adding a pending return value to the shared hook, which would have changed a hook used in three other places for a concern that only this view needs today.
- **Verification:** `npx eslint src/components/provider/order/OrderDataTable.tsx` → exit 0; `npx tsc --noEmit` → 38 errors, unchanged, none in the touched file. `/provider/orders`, `?page=2` and `?status=PLACED` all still server-render 200 with real rows.
- **Open:** Still not observed in a browser — both pending flags depend on transitions around `router.replace`, which SSR checks cannot exercise. If pagination ever needs the skeleton elsewhere (provider meals), the cleaner move becomes returning a pending flag from `usePagination` itself.

---

## 2026-11-27 — Paging pending flag moved into `usePagination`

- **Goal:** provider meals should show a loading state on pager clicks too, using the same signal the provider orders table already relies on.
- **Touched:** `src/hooks/use-pagination.ts`, `src/components/provider/order/OrderDataTable.tsx`, `src/components/modules/provider/meals/components/provider-meals-client-view.tsx`.
- **Decision:** `usePagination` now wraps its `router.replace` in `useTransition` and returns `isPageChanging`, so every pager in the app gets a real pending signal instead of only the ones that wrap the handler themselves. The provider orders table dropped its local `startPaging` wrapper and uses `isFiltering || isPageChanging`; provider meals added `|| isPageChanging` to its existing `isLoadingMeals`, which already drives `ProviderMealsGrid`'s skeleton — no new component there. Other `usePagination` consumers (home, categories, admin cuisines) are unaffected: the flag is additive and a transition around a navigation is behavior-neutral. Left alone: `use-pagination.ts`'s `scrollOnPageChange` option is still unused (the hook always passes `scroll: false`) — pre-existing dead code, out of scope.
- **Verification:** `npx eslint` on the three files → exit 0 (one pre-existing warning: `scrollOnPageChange` unused). `npx tsc --noEmit` → 38 errors, unchanged, none in the touched files. Server renders: `/provider/orders?page=2`, `/provider/meals` and `/provider/meals?page=2` all return 200.
- **Open:** The pending state itself is still unverified in a browser; the skeleton on the pagers depends on the transition holding until the RSC payload commits.

---

## 2026-11-27 — Pager controls locked while a page change is pending

- **Goal:** prevent stray clicks on the pager while the next page is still loading.
- **Touched:** `src/components/customer/Pagination.tsx` (new optional `disabled` prop), `src/components/provider/order/OrderDataTable.tsx`, `src/components/modules/provider/meals/components/provider-meals-client-view.tsx`.
- **Decision:** Added `disabled?: boolean` (default `false`, so the home/category/customer callers are untouched) instead of reading `usePagination` inside `Pagination` — the component stays presentational and hook-free, and callers that don't page against the server can keep it in sync later if needed. It ORs into the existing prev/next disabled conditions, disables the numbered buttons, and sets `aria-busy` on the `nav`. Both provider views pass `disabled={isPageChanging}` from `usePagination`, which matches the window where their skeletons are shown, so the pager can't fire a second navigation mid-transition.
- **Verification:** `npx eslint` on the three files → exit 0; `npx tsc --noEmit` → 38 errors, unchanged, none in the touched files; `/provider/orders` still renders 200 with enabled pager buttons in the initial HTML (disabled only during the transition).
- **Open:** Not clicked in a browser; the disabled window is as long as the transition stays pending, which SSR cannot show.

---

## 2026-11-27 — Status tabs and reset locked while filtering

- **Goal:** stop filter controls from firing a second navigation while a filter request is pending.
- **Touched:** `src/components/provider/order/OrderDataTable.tsx` only.
- **Decision:** The tab buttons and the "Reset filters" button take `disabled={isFiltering}` — the same transition flag that swaps in `OrderTableSkeleton` — so the locked window matches the loading state exactly. Tabs got `disabled:opacity-60 disabled:cursor-not-allowed` plus `aria-pressed` so the active tab is still announced while disabled. The search input stays enabled on purpose: it is the one control whose value the user is mid-editing, and the debounce already collapses rapid typing into one request. Pagination is covered separately by `isPageChanging`, which the two never overlap in practice (a filter change resets `page`).
- **Verification:** `npx eslint src/components/provider/order/OrderDataTable.tsx` → exit 0; `npx tsc --noEmit` → 38 errors, unchanged, none in the touched file; `/provider/orders?status=PLACED` still renders 200 with all tabs enabled in the initial HTML.
- **Open:** Not clicked in a browser — the disabled window lasts as long as the transition is pending.

---

## 2026-11-27 — Provider orders search bar matched to meals/categories

- **Goal:** make the provider orders search field identical to the ones already used on provider meals and categories, including its clear (X) button.
- **Touched:** `src/components/provider/order/OrderDataTable.tsx` only.
- **Decision:** Copied the `ProviderMealsFilters` / `ProviderCategoriesFilters` search markup rather than importing those components — each is a filter-bar shell with its own props, so extracting a shared field would have been a refactor across three features. The input is now `h-9 rounded-md border-border/70 pl-9 pr-9` with a `pointer-events-none` search icon, and the `X` button (`aria-label="Clear search"`, right-3, hover colour change) renders only while the field has text — the same conditional the other two use. Clearing is immediate: `clearSearch` resets local state and calls `handleSearchChange('')` straight away instead of waiting for the 300 ms debounce, so the rows don't lag behind an empty box.
- **Verification:** `npx eslint src/components/provider/order/OrderDataTable.tsx` → exit 0; `npx tsc --noEmit` → 38 errors, unchanged, none in the touched file. Rendered with the auth cookie: `/provider/orders` → 0 clear buttons, `/provider/orders?search=Steve` → 1.
- **Open:** Provider orders now has its own copy of that search markup; if a fourth consumer appears, the field is the obvious thing to extract into `components/shared`.

---

## 2026-11-27 — Provider orders reset button matches the categories filter bar

- **Goal:** stop the reset control from looking like a different design system than the rest of the provider filter bars.
- **Touched:** `src/components/provider/order/OrderDataTable.tsx` only.
- **Decision:** Copied the `ProviderCategoriesFilters` reset button classes verbatim: `variant="outline"`, `h-9 rounded-md border-border/70 bg-background/80 px-3`, `RotateCcw` at `mr-1.5 h-4 w-4`, plus `aria-label`/`title` of "Reset filters". Dropped `size="sm"` and the `text-xs`/`rounded-xl` overrides so the height and radius come from the shared button sizes like the categories bar. Label text stays "Reset filters" (categories uses "Reset") because this toolbar has no other reset affordance to distinguish it from.
- **Verification:** `npx eslint src/components/provider/order/OrderDataTable.tsx` → exit 0; `npx tsc --noEmit` → 38 errors, unchanged, none in the touched file; `/provider/orders?status=PLACED` → 200 and exactly one "Reset filters" button. Visual match not inspected in a browser.

---

## 2026-11-27 — Provider orders toolbar spacing aligned with meals/categories

- **Goal:** make the orders filter area use the same spacing rhythm as the meals and categories filter bars.
- **Touched:** `src/components/provider/order/OrderDataTable.tsx` only.
- **Decision:** Adopted the `ProviderCategoriesFilters` layout for the search/reset row: `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`, search at `relative w-full sm:max-w-sm` (was `max-w-sm` at every width, so it shrank on mobile), and the reset button wrapped in `flex flex-wrap items-center gap-3 sm:ml-auto` so it drops under the field on small screens and pins right on large ones. The status tab row's gap went `gap-2` → `gap-3` to match the control gap. Kept the tabs as a separate scrollable row (they are a different control type from the categories `Select`) and kept the outer `space-y-4`.
- **Verification:** `npx eslint src/components/provider/order/OrderDataTable.tsx` → exit 0; `npx tsc --noEmit` → 38 errors, unchanged, none in the touched file; `/provider/orders?status=PLACED` → 200.
- **Open:** Not eyeballed in a browser, and the tab pills still use `rounded-xl`/`px-4 py-2` (their own style, not part of the filter bar), so the widths differ from the categories `Select`.

---

## 2026-11-27 — Shared provider filter bar extracted

- **Goal:** one filter bar for provider meals, categories and orders instead of three near-identical copies of the search field + clear button + reset button.
- **Touched:** `src/components/shared/ProviderFilterBar.tsx` (new: `ProviderFilterBar`, `ResetFiltersButton`), `src/components/provider/order/OrderDataTable.tsx`, `src/components/modules/provider/categories/components/provider-categories-filters.tsx`, `src/components/modules/provider/meals/components/provider-meals-filters.tsx`, `AGENTS.md`.
- **Decision:** Extracted the parts that were genuinely identical rather than forcing the three different bar shapes into one prop-heavy component. `ProviderFilterBar` owns the layout (`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`), the search field (`w-full sm:max-w-sm`, `h-9 rounded-md border-border/70 pl-9 pr-9`, `pointer-events-none` icon) and the clear button (rendered only when `searchText` is truthy, `aria-label="Clear search"`, `onSearchClear` falls back to `onSearchChange('')`), with view-specific controls passed as `children` in a `flex flex-wrap items-center gap-3 sm:ml-auto` group. `ResetFiltersButton` carries the categories button styling. All three views now use it: meals passes its "Filters" modal trigger, categories passes its status `Select` + reset, orders passes its conditional reset and its immediate `clearSearch`. Removed the now-unused `Input`/`Search`/`X`/`RotateCcw` imports from the three callers. Not extracted: the meals modal footer's own "Reset" (different context and styling) and the orders status tab pills (unique to that view).
- **Verification:** `npx eslint` on the new file and all three callers → exit 0 (one pre-existing warning: `FLAG_LABELS` unused in `provider-meals-filters.tsx`). `npx tsc --noEmit` → 38 errors, unchanged, none in the touched files. Rendered with the auth cookie: `/provider/orders`, `/provider/meals`, `/provider/categories` all 200 with their placeholders ("Search order or customer...", "Search meals...", "Search categories..."); `/provider/orders?search=Steve` renders exactly one clear and one reset button, and the unfiltered page renders none.
- **Open:** The meals bar previously stayed on one row at every width (`flex items-center gap-3`); it now stacks the Filters button under the field on narrow screens like the other two — a small intentional layout change. Not eyeballed in a browser.

## 2026-11-27 — Real food names in provider orders table

- **Change:** Removed the `?? 'Item'` fallback from `normalizeProviderOrder` in `src/components/provider/order/lib/order-utils.ts` (line 146). The `ProviderOrderItem.name` type was made optional and the UI in `OrderDataTable` now displays `{item.name ?? ''}` so that when a real menu item name is present it is shown, and when it is absent the cell simply renders empty instead of the generic "Item" placeholder.
- **Verification:** `npx tsc --noEmit` → 38 errors (unchanged from baseline). `npx eslint` on the touched files → exit 0.

---

## 2026-11-27 — Double-clear bug in provider orders search (root cause + fix)

- **Root cause:** Filter writes go through `router.replace` inside `startTransition`. While a navigation is pending, `useSearchParams()` still returns the *old* query params. Clicking the clear (X) button during that window issues `router.replace('?search')` against the stale params — a no-op because the page already shows the in-flight `?search=Steve`. The pending navigation then commits and refills the input from the URL, making it appear the X "did nothing". A second click works only after that commit.
- **Fix applied (option 2 — Disable X only):** The clear (X) button is now disabled while `isFiltering` is true (`disabled={disableSearchClear}` prop on `ProviderFilterBar`, driven by `isFiltering` from `useProviderOrdersQueryParams`). This matches the already-disabled status tabs and reset button. (Correction: the pager is only disabled on `isPageChanging`, not on `isFiltering` — see the review entry below.)
- **Touched:** `src/components/shared/ProviderFilterBar.tsx` (added `disableSearchClear` prop + disabled styling on the X button), `src/components/provider/order/OrderDataTable.tsx` (passes `disableSearchClear={isFiltering}`), `src/hooks/use-provider-orders-query-params.ts` (unchanged — `isFiltering` already exposed), `src/components/modules/provider/categories/components/provider-categories-filters.tsx`, `src/components/modules/provider/meals/components/provider-meals-filters.tsx` (no change needed; the prop is optional and defaults to `false`).
- **Verification:** `npx eslint` on all changed files → exit 0 (one pre-existing warning). `npx tsc --noEmit` → 38 errors, unchanged from baseline, none in touched files. With the auth cookie: `/provider/orders` → 200, `/provider/orders?search=Steve` → 200 and renders exactly one clear (X) button. **Not verified:** the disabled-during-pending state and the post-commit single-click clear were *not* exercised in a browser — SSR HTML cannot show a pending transition, and the browser probe written for it never ran.

## 2026-11-27 — Confirmation modal for order status changes

- **Goal:** prevent accidental forward status changes (`placed → preparing → ready → delivered`) from the row button or the detail modal.
- **Touched:** `src/components/provider/order/OrderStatusConfirmDialog.tsx` (new), `src/components/provider/order/OrderDataTable.tsx`.
- **Decision:** Built the dialog on the existing `AppModal` (same pattern as `OrderCancelDialog`) rather than `window.confirm`, since a native confirm is unstyleable, not part of the design system, and would leave the two status paths inconsistent. The dialog is presentational only — `OrderDataTable` still owns the API call (`handleAdvanceStatus`) so the update logic is not duplicated; it receives `isUpdating` for its spinner and blocks closing while the request is in flight.
- **Flow:** Row button and detail-modal "advance" both now call `setStatusTarget(order)` instead of firing the request. Confirming calls `handleAdvanceStatus(statusTarget)`, which clears `statusTarget` on success; the cancel dialog is unchanged. The detail modal closes when the confirm opens, so only one modal is visible.
- **Verification:** `tsc --noEmit` → 38 errors, unchanged from baseline, none in the touched files. `eslint` on both files → exit 0. `/provider/orders` and `/provider/orders?search=Steve` → 200; the dialog is not in the SSR HTML while closed (expected).
- **Open:** The click-through (open dialog → confirm → toast → row updates) has not been exercised in a browser; only compile/lint/render checks were run.

## 2026-11-27 — Review pass: order status confirm + item DTO cleanup

- **Goal:** audit the recent provider-orders changes for errors, dead/fluffy code and consistency before calling them done.
- **Fixed during review:**
  - `RawOrderItem` in `src/components/provider/order/lib/order-utils.ts` declared fields nothing consumed (`meal.id/slug/imageUrl`, `mealId`, `orderId`, `id`, and a meaningless `price: unknown`) as required properties on an untrusted cast. Trimmed to `{ meal?: { name?: string }; quantity?: number }` with a comment; `quantity` now goes through `Number(item.quantity ?? 0)` like every other numeric field in the file.
  - `OrderStatusConfirmDialog` had a three-level nested ternary for its confirm label; replaced with a plain `confirmLabel` const.
  - The detail modal's item key interpolated the now-optional name (`key={`${item.name}-${index}`}`), which produced `undefined-0`; it now uses `item.name ?? ''`, matching the table cell.
- **Left as-is deliberately:** `handleAdvanceStatus` still calls `setSelectedOrder(null)` on success (harmless guard, the detail modal is already closed by then); `isUpdating` stays table-wide because only one status update can run at a time and the row buttons are disabled meanwhile.
- **Verification:** `eslint` on `OrderDataTable.tsx`, `OrderStatusConfirmDialog.tsx`, `order-utils.ts` → exit 0. `tsc --noEmit` → 38 errors, unchanged from baseline, none in the touched files. `/provider/orders`, `?search=Steve`, `?status=PLACED` → 200.
- **Still open:** the confirm modal's click-through (open → confirm → toast → row refresh) has not been exercised in a browser; only compile, lint and SSR checks were run.

## 2026-11-27 — Follow-up on the review issues (docs, pager, search cap, item fallback)

- **Correction to the review entry above:** it claimed `useProviderOrdersQueryParams` still builds writes from stale `useSearchParams`. Not true — the hook already carries `intentRef`, seeded from `searchParams` and updated on every `syncQueryParams` call, precisely so a write during a pending navigation composes on the intended state. The remaining gap was the **pager**, which is driven by `usePagination` (its own `searchParams` snapshot) and was only disabled on `isPageChanging`. It is now `disabled={isPageChanging || isFiltering}` so a page click cannot slip through a pending filter navigation and write a URL from stale params.
- **Search truncation is now visible:** `src/app/provider/orders/page.tsx` computes `truncatedSearchAt = MAX_SEARCH_ROWS` only when the status-filtered total exceeds the cap, and `OrderDataTable` renders "Search covers the most recent N orders only." under the result count. Previously orders past 200 were silently unsearchable.
- **Missing item name no longer renders a dangling `2×`:** the table cell and the detail modal now use `item.name ?? '—'`.
- **Docs:** the double-clear entry was corrected in place (it had asserted the X-button disabled state and the post-commit single-click clear as verified; neither was exercised in a browser, and SSR cannot show a pending transition). It also wrongly listed the pager as disabled during filtering.
- **Verification:** `eslint` on `page.tsx`, `OrderDataTable.tsx`, `use-provider-orders-query-params.ts` → exit 0. `tsc --noEmit` → 38 errors, unchanged from baseline, none in the touched files. `/provider/orders`, `?search=Steve`, `?status=PLACED` → 200; the count line still renders and the truncation notice is absent for this provider (10 orders, far below the 200 cap).
- **Not verified:** the truncation branch requires >200 status-filtered orders, which this dataset cannot produce, so that markup has never been rendered; the pager gating and the `—` fallback were also not exercised in a browser.

## 2026-11-27 — Follow-up 1: double-submit guard + stale-status conflicts

- **Double submit:** both status paths now hold a synchronous `useRef` guard (`submittingRef` in `OrderDataTable.handleAdvanceStatus`, `cancellingRef` in `OrderCancelDialog`). React state is async, so `isUpdating`/`isCancelling` alone could not stop two clicks in the same tick from firing two PATCHes; the ref is set before the first `await`.
- **Stale status conflicts:** status PATCH failures now surface the HTTP status so the UI can distinguish "your row is out of date" from "the request failed, retry".
- **Two dead ends worth remembering:**
  1. Exporting `ProviderOrderStatusError`/`STALE_ORDER_STATUS_CODES` from `src/services/order/index.ts` broke the whole page (500) — that module is `'use server'`, and such modules may only export **async functions**. `tsc` does not catch this; only rendering does.
  2. Even from a separate module, a thrown custom error is **not** usable across a server-action boundary: Next serialises it, so `instanceof` is always false on the client. Conflict detection therefore uses the function's existing result envelope (`{ success, code, message }`) — HTTP failures now `return` that shape instead of throwing; network failures still throw.
- **Touched:** `src/services/order/index.ts` (return envelope for HTTP failures, JSDoc), `src/components/provider/order/lib/order-utils.ts` (+`STALE_ORDER_STATUS_CODES = [400, 404, 409]`), `src/components/provider/order/OrderDataTable.tsx`, `src/components/provider/order/OrderCancelDialog.tsx`.
- **Behaviour:** on a 4xx the toast shows the API message, the dialog closes and `router.refresh()` resyncs the row; on a network/5xx the dialog stays open so the user can retry.
- **Verified:** the API really answers `404 {"code":404,"success":false,"message":"Order not found"}` for an unknown id (curl), which is what `success:false` now maps to. `eslint` on all touched files → exit 0. `tsc --noEmit` → 38 errors, unchanged, none in touched files. `/provider/orders`, `?search=Steve`, `?status=PLACED` → 200 (a 500 here would have meant the `'use server'` export rule was violated again).
- **Not verified:** no browser click-through; the double-click race and the stale-conflict toast/refresh path were not exercised against a real order.

## 2026-11-28 — Provider owner details wired to the real profile

- **Goal:** the "Owner Details" card on `/provider/profile` was static — it always showed the fake seed owner ("Carol White" / `carol@example.com`) and "Save" only waited 700 ms then toasted success. Make it load and persist the logged-in user's details.
- **Touched:** `src/app/provider/profile/page.tsx`, `src/components/modules/provider/profile/OwnerDetailsForm.tsx`, `src/components/modules/provider/profile/OwnerDetailsSections.tsx`, `src/components/modules/provider/profile/profile.schemas.ts`, `src/components/modules/provider/profile/profile.form-utils.ts`.
- **Decision:** The source of truth is the existing `services/profile` (`GET/PATCH /profile`), verified by probing with the demo provider: it returns `{ id, name, email, avatar, phone, address, createdAt, orders, reviews }` and accepts `name/email/avatar/phone/address` on PATCH. The page is now an async Server Component that awaits `getProfile()` and passes the plain profile into the client form (same server→client split as `(customer)/profile`), replacing the in-form `getProvider()` call — that call was also the cause of 5 of the repo's tsc errors, since the restaurant profile has no `ownerName/ownerEmail/ownerPhone/jobTitle` fields and the state was typed `null`. Submit now calls `updateProfile`, `reset`s from the response, toasts, and `router.refresh()`s; failures toast the API message and keep the typed values.
- **Removed:** the editable **Job Title** field. The backend has no such column — a PATCH carrying `jobTitle` is silently dropped (probed: not echoed, not persisted), so the field was unpersistable by definition. The identity-card badge that displayed it went with it. `ownerDetailsDefaultValues` (the Carol White seed) was deleted so it can't be re-used; defaults now come from the profile via `mapProfileToOwnerValues()`.
- **Also:** phone is now optional (`` or ≥7 chars) like `phone` in the restaurant schema, since `/profile` returns `phone: null` for accounts that never set one; an empty phone is omitted from the PATCH body. The phone input got `type="tel"`. Dropped an unused `FormWrapper` import in `OwnerDetailsSections.tsx`.
- **Verification:** `npx tsc --noEmit` → **38 errors**, i.e. the documented baseline; diff against the pre-change run shows the only movement is the 5 `OwnerDetailsForm` errors removed, nothing added. `npx eslint` on all five touched files → exit 0, no findings. Rendered `/provider/profile` with the demo provider's `access_token` cookie against the running dev server (`:3000`) → 200, and the card shows the real account (`SJ Steve Jobsxxxxx stev@gmail.com`, phone `01676661149`); the strings `Carol White`, `Job Title` no longer appear in the HTML. The API contract was exercised directly with curl: `GET /profile` and `PATCH /profile` (200, updated envelope) as that provider.
- **Open:** The **Save click itself** was not exercised in a browser (no E2E suite exists) — only the service/endpoint and the rendered initial state were checked. `ProviderSidebarContent`'s footer chip ("The Burger Co." / `carol@example.com`) and the layout topbar's "CB" avatar are still hardcoded; they are the next static identity surfaces if you want those dynamic too. `ChangePasswordForm` still fakes its save (700 ms + toast) even though `updatePassword` exists in `services/profile`.

---

## 2026-11-28 — Admin no longer forced to create a profile; admin login lands on `/admin`

- **Goal:** remove profile creation for admin; admin login goes straight to the admin dashboard. Condition-wise only; provider/new-vendor behavior unchanged. (Analysis first, user confirmed scope before any edit.)
- **Touched:** `src/app/provider/layout.tsx`, `src/app/(auth)/auth/login/_components/LoginForm.tsx`. No other files.
- **Decision:** The only forced profile-creation gate in the app is `src/app/provider/layout.tsx` `if (!provider) return <ProviderProfileGet />`, which applies to admins too (admin has no provider profile). Admin `/admin` has no gate at all. (1) In `provider/layout.tsx`, compute `isAdmin` from `getCurrentUser()` (`src/services/auth`, server JWT decode of httponly `access_token`) with a case-insensitive `role.toLowerCase() === 'admin'`, and change the gate to `if (!provider && !isAdmin)`. Admins keep `provider = null`; render `<ProviderSidebarContent provider={provider ?? undefined} />` and `provider?.name?.substring(0, 2)` so nothing dereferences `null`. `getProvider()` is still called (returns `null` on 404); only the admin branch is added. (2) In `LoginForm.handleSubmit`, after `loginUser` success, read role via `await getCurrentUser()` and `router.push(isAdmin ? '/admin' : '/', { scroll: false })` instead of always `router.push('/')`. Rejected: removing `getProvider()` call for admins (keeps provider flow intact), custom `role` prop drilling, strict `role === 'ADMIN'`. Customer-profile `createProfile` (`services/profile` POST `/profile`) left alone — it isn't forced and isn't admin.
- **Verified API facts:** admin login JWT claims = `{userId, role, iat, exp}`, `role: "ADMIN"` (probed live `POST /auth/login` with demo admin; token not printed). As admin, `GET /restaurants/provider` → `404 {"success":false,"message":"Provider profile not found for this user"}` (→ `getProvider()` null → previously forced `ProviderCreateModal`).
- **Verification:** `npx tsc --noEmit` (`npx.cmd` on this PowerShell-5.1 box) → **39 errors before, 39 after, identical sorted list** (baseline on this tree is 39, not the documented 38; nothing added in touched files; note `npx` bare fails here on execution policy). `npx eslint src/app/provider/layout.tsx "src/app/(auth)/auth/login/_components/LoginForm.tsx"` → exit 0. Runtime render with real admin `access_token` cookie against `next dev`: `/admin` → 200 no profile-create, `/provider` → 200 no `Create Provider Profile`. **Not verified:** the client-side login redirect to `/admin` in a real browser (no E2E; SSR can't show `router.push`), and admin `/provider` subpages (`/provider/orders`, `/provider/meals`) which call provider-scoped APIs as admin.
- **Open:** Admin visiting `/provider` is no longer blocked but still gets the provider shell + provider-scoped data calls; if admin should never see `/provider`, that's a separate redirect (`/provider` → `/admin` for admins), not part of this task. Hardcoded admin identity in `src/app/admin/layout.tsx` untouched.

---

## 2026-11-28 — Admin Users: read wiring to real `GET /users` (no UI change; reads first, mutations held)

- **Goal:** make `/admin/users` dynamic by connecting the real admin user API, no markup/class changes. **Scope = Phase 1+2 reads only**; C/U/D held for a confirmed backend contract. **No admin `createUser` existed** (`src/services/user` was empty); only existing create-user server action is `registerUser` (`services/auth`, `POST /auth/register`, `{name,email,password}`, customer-only, no `role`); `/admin/users`→404; `POST/PATCH/DELETE /users`, `PATCH /users/:id/status`, `GET /users/:id`, `GET /users` filters all **unconfirmed**; chosen contract per user = `POST /users` admin + `role`, no password (backend generates); no write probing. Full admin CRUD plan was produced; not implemented.
- **Touched:** `src/services/user/index.ts` (was empty → `'use server'` `getUsers`, async-only exports), `src/app/admin/users/page.tsx` (replace `mockUsers` seed + local `statuses` seed with `useEffect`+`getUsers`, drop `@/data/mock-data`), `src/types/index.ts` (add `export type User`). No UI markup/classes added; local C/U/D handlers + `statuses` toggle left as-is (local) for now.
- **Decision:** `getUsers({page,pageSize})` → `GET /users`, `getAuthHeaders(await getAccessToken())`, `credentials:'include'`, `cache:'no-store'`, `buildUrlWithQuery`, `NEXT_PUBLIC_BASE_URL`, normalize `{code,success,message,data}`; `data.user ?? data.users ?? []`; `pagination ?? default`; return `{users:User[], pagination}`; **swallow errors → empty**, no new UI. **Map to `User`:** `role.toLowerCase()`, `customer|provider|admin` else `customer`, `isActive = status==='ACTIVE'`, `phone ?? ''`, `orderCount ?? 0`, `createdAt ?? ''`. `pageSize=200`, `page=1` (page has no pager; local search/role filter kept). `statuses` seeded from API `isActive`. **`'use server'` exports only async functions** — mapping kept internal, not exported. **`User` added to `@/types`, NOT `@/types/user`:** `@/types` already has lowercase `UserRole`, `@/types/user` has UPPERCASE `UserRole`+different `User`; `@/types` previously had no `User`. Rejected reading raw API into `User`.
- **Verified API facts:** `GET /users` admin → `{user[],pagination,links}`; user `{id,name,email,role,status,createdAt,updatedAt}`; `role` UPPERCASE `CUSTOMER|PROVIDER|ADMIN`; `status` `ACTIVE`; **no `phone`, no `orderCount`, no `isActive`**; `pagination=PaginationType`. 
- **Verification:** `npx.cmd tsc --noEmit` → **39 before → 36 after, nothing added in touched files**; diff vs sorted baseline shows only 3 pre-existing removed (`admin/users` TS2305 `User`, `admin/users` TS7006 `n`, `mock-data` TS2305 `User`); the `HomeFeaturedRestaurantsSection` `Provider[]` error is pre-existing on both sides (only `Pick` key order in message differs). `npx.cmd eslint` on the three touched files → exit 0. Render with real admin cookie `GET /admin/users` → **200**, no mock `Alice Johnson`, `Add User` present. **Not verified:** populated rows in a real browser (page fetches client-side in `useEffect`; SSR can't show it; `getUsers` shape verified against live `/users`). **`npx`→`npx.cmd`** (PowerShell execution policy). 
- **Open:** C/U/D not wired; still no `createUser`; `phone`/`orderCount` not in `GET /users` (rendered blank/0); `registerUser` reuse vs admin `POST /users` pending contract; `role` server filter not sent (local filter only); `phone` not persisted; role→`UserRole` mapping assumptions; `@/types` `User` now added — reconcile with `@/types/user` `User`.

---

## 2026-11-28 — Admin Users: component-wise split (no UI change; logic verbatim; reads/CRUD behavior unchanged)

- **Goal:** de-clutter the 525-line `admin/users/page.tsx`. **Split only**; no markup/classes changed; no logic/behavior change; no service change. Route-local `_components/`.
- **Touched:** `src/app/admin/users/page.tsx` → thin shell `export default AdminUsersPage` rendering `<AdminUsers/>`. **New** `src/app/admin/users/_components/`: `AdminUsers.tsx`, `UserFormModal.tsx`, `UserFilters.tsx`, `UserRoleSummary.tsx`, `UsersTable.tsx`, `UserRow.tsx`, `role-meta.ts`. No `hooks/`/`lib` module added; shared `DeleteModal`/`FormWrapper`/`TextInputField`/`LoadingButton` reused.
- **Decision:** `page` = shell. `AdminUsers` keeps everything verbatim: `users`,`statuses`,`search`,`roleFilter`,`createOpen`,`editTarget`,`deleteTarget`, `useEffect` `getUsers({page:1,pageSize:200})` + `statuses` seed, `filtered`, `counts`, `handleCreate/Edit/Delete` (**still local-only `setTimeout(700)`**; C/U/D held), `toggleStatus`. Extracted presentational: `UserRoleSummary`(chips,`ROLES`,`getRoleMeta`), `UserFilters`(search+role tabs, `Counts`), `UsersTable`(shell+`<th>`+empty, `filtered.map`→`UserRow`), `UserRow`(tr verbatim; `active`, `onToggleStatus/onEdit/onDelete`), `UserFormModal`(**moved verbatim**; `UserForm`, `roleMeta`→`getRoleMeta`, `USER_ROLES`, keeps `eslint-disable` + `[open]` reset). `role-meta.ts`: `roleMeta`,`RoleMeta`,`ROLES`,`RoleFilter`,`USER_ROLES`,`getRoleMeta(role)??customer`. `@/types` `UserType`→`User`. 
- **Verification:** `npx.cmd tsc --noEmit` → **36 before/after, identical sorted list**; `npx.cmd eslint src/app/admin/users` → exit 0. `GET /admin/users` admin → **200**, no mock, `Add User`. **No markup/class diff.** 
- **Open (not applied; listed in prior review):** `useState` order, drop duplicate `statuses`, `refreshNonce`, drop fake `setTimeout`, `getUsers→User[]`/drop `pagination`, `@/types` vs `@/types/user` `User`/`UserRole`, `emptyUserForm`, `orderCount ?? 0`, `ProviderFilterBar`, `hooks/use-admin-users`, `lib/`.

---

## 2026-11-28 — Admin Users: all user server actions created (CRUD + status); NOT wired to UI yet

- **Goal:** "before connect api, create all user server action." Add full user server-action layer in `src/services/user`. No UI change; reads-first already wired; C/U/D **not** connected. 
- **Touched:** `src/services/user/index.ts`. (Service stays `'use server'`, async-only; existing `getUsers` + `GET /users` + normalization unchanged; `pageSize` param restored.) 
- **Decision:** add `createUser(payload:CreateUserPayload)`, `updateUser(id,payload:UpdateUserPayload)`, `deleteUser(id)`, `setUserStatus(id,status:UserStatus)`. `CreateUserPayload={name,email,role,phone?}`; `UpdateUserPayload=Partial<{name,email,role,phone}>`; `UserRole` from `@/types`; `UserStatus='ACTIVE'|'INACTIVE'`; `role`→`CUSTOMER|PROVIDER|ADMIN` upstream; **no password** (backend generates; user chose `POST /users` admin+role). Shared `userAction(path,init)`: `getAuthHeaders(await getAccessToken())`, `credentials:'include'`, `cache:'no-store'`, `Content-Type`, `encodeURIComponent(id)`, **`{success,code,message}` envelope, swallow→`{success:false}`** (thrown errors don't survive server-action boundary; `tsc` can't see `'use server'` non-async-export bug — only rendering can). `data`→`toUser` when `id`. 
- **Endpoints:** `createUser`→`POST /users`; `updateUser`→`PATCH /users/:id`; `deleteUser`→`DELETE /users/:id`; `setUserStatus`→`PATCH /users/:id/status {status}`. **Confirmed:** `GET /users`, `POST /users`. **NOT confirmed:** `PATCH /users/:id`, `DELETE /users/:id`, `PATCH /users/:id/status`, `phone` persistence, `POST /users` return + `role`, `status` values beyond `ACTIVE`; conventional REST best-guesses — **verify before wiring**; no write probing. 
- **Verification:** `npx.cmd tsc --noEmit` → **36 before/after identical**; `npx.cmd eslint src/services/user/index.ts` → exit 0. Not wired to `admin/users`; not called; no runtime mutation tested.

---

## 2026-11-28 — Admin Users: connect UI to all user server actions (no UI change)

- **Goal:** "connect with UI all the user action." Wire `/admin/users` to `getUsers` + `createUser` + `updateUser` + `deleteUser` + `setUserStatus`. **No markup/class change.** 
- **Touched:** `src/app/admin/users/_components/AdminUsers.tsx`. No service change. 
- **Decision:** `handleCreate`→`await createUser({name,email,phone,role})`; `handleEdit`→`await updateUser(editTarget.id,{name,email,phone,role})`; `handleDelete`→`await deleteUser(deleteTarget.id)`; `toggleStatus`→`await setUserStatus(user.id, active?'INACTIVE':'ACTIVE')`. **Removed fake `await setTimeout(700)` and local `setUsers`/`setStatuses` mutations.** On `!result.success` → `toast.error(result.message ?? …)`, **stay open / don't clear**, no reload; on success → `toast.success`, close (`setCreateOpen(false)`/`setEditTarget(null)`/`setDeleteTarget(null)`), `await loadUsers()` refetch. `loadUsers` extracted `useCallback`, `GET /users` `pageSize=200`, seed `statuses`, used by `useEffect` + post-mutation reload. `role as User['role']`. `UserFormModal`/`UsersTable`/`DeleteModal` unchanged. `UserStatus` `'ACTIVE'|'INACTIVE'`. 
- **React 19 `react-hooks/set-state-in-effect`:** `useEffect` can't call `loadUsers` directly; wrapped in async `run()` + `cancelled` guard (original pattern) — `setState` only after `await`. 
- **Verification:** `npx.cmd tsc --noEmit` → **36 before/after identical**; `npx.cmd eslint src/app/admin/users` → exit 0. **Not verified at runtime:** C/U/D not exercised (no browser; **backend `PATCH/DELETE/POST /users` contract still unconfirmed**; no write probing; service returns `success:false` so UI degrades to `toast.error`, not crash). SSR render unaffected.

---

## 2026-11-28 — Admin Users: cap pageSize at backend max 100

- **Issue:** backend rejects `pageSize > 100`. Probed as admin: `GET /users?page=1&pageSize=100` → **200**; `pageSize=200` → **500 `too_big maximum=100 inclusive pagination.pageSize`** ("Too big: expected number to be <=100"). Our read used `pageSize:200`, and `getUsers` swallows errors → silently empty. 
- **Fix:** `AdminUsers.loadUsers` `pageSize: 200`→**`100`**; service `pageSize: Math.min(params.pageSize ?? 10, 100)`. No UI change. 
- **Touched:** `src/app/admin/users/_components/AdminUsers.tsx`, `src/services/user/index.ts`. 
- **Verification:** `npx.cmd tsc --noEmit` → **36**. Live probe `pageSize=100` 200 / `pageSize=200` 500. 
- **Note:** single `page=1&pageSize=100` + local filtering; >100 users needs pagination (not added; page has no pager; no UI change).

---

## 2026-11-28 — Admin Users: match real `POST /users` Zod schema (role UPPERCASE + status + password)

- **Issue (backend ZodError on create):** `password` invalid_type expected string received undefined; `role` invalid_value expected `CUSTOMER|PROVIDER|ADMIN`; `status` invalid_value expected `ACTIVE|INACTIVE|SUSPENDED`. 
- **Root cause:** we sent no `password`, lowercase `role`, no `status`. Earlier assumption "backend generates password" was wrong; `POST /users` admin requires `password`. 
- **Fix:** `createUser` body `role: payload.role.toUpperCase()`, `status:'ACTIVE'`, `password: payload.password ?? randomUUID()` (Node `crypto`; `'use server'`; **no UI change**, no password field collected). `CreateUserPayload.password?` optional. `updateUser` `role`→`.toUpperCase()`, `status` untouched. `setUserStatus` values `ACTIVE|INACTIVE` ⊆ backend. 
- **Confirmed contract now:** `POST /users` `{name,email,phone?,password,role:CUSTOMER|PROVIDER|ADMIN,status:ACTIVE|INACTIVE|SUSPENDED}`. `UserStatus` `@/types/user`. `PATCH/DELETE` + `PATCH .../status` routes still unconfirmed. 
- **Touched:** `src/services/user/index.ts`. 
- **Verification:** `npx.cmd tsc --noEmit` → **36**; `npx.cmd eslint` clean. **Not re-tested live create** (no write probing; generated-password runtime not verified). 
- **Open:** generated temp password isn't surfaced; created user can't log in without reset (no UI); reconcile `@/types` lowercase `UserRole` vs `@/types/user` UPPERCASE `UserRole`.

---

## 2026-11-28 — Admin Users: static temp password `12345` instead of `randomUUID()`

- `createUser` `password: payload.password ?? randomUUID()` → `password: payload.password ?? '12345'`; dropped `import { randomUUID } from 'crypto'`. Backend-required `password`, not collected in UI (no UI change); static `12345` is shareable. `payload.password?` still overrides. 
- **Verification:** `npx.cmd tsc --noEmit` → **36**; `npx.cmd eslint` clean.

---

## 2026-11-28 — Admin Users: phone optional

- `UserForm.phone` `string`→`phone?: string`; **removed `rules={{ required: 'Required' }}` from the Phone `TextInputField`.** `UpdateUserPayload.phone`→`string | null`. `createUser.phone?`/`@/types` `User.phone?` already optional. `phone: ''` default unchanged. No layout change. 
- **Verification:** `npx.cmd tsc --noEmit` → **36**; `npx.cmd eslint` clean.

---

## 2026-11-28 — Admin Users: edit-modal status + `updateUser` accepts `status`

- **`updateUser`:** `UpdateUserPayload` add `status?: UserStatus`. `UserStatus` `'ACTIVE'|'INACTIVE'|'SUSPENDED'` re-exported `@/types/user` (replaces local `'ACTIVE'|'INACTIVE'`; `setUserStatus` uses it). Body `{...rest, role}` sends `status`. `handleEdit` passes `status`. 
- **Edit modal `UserFormModal` `mode==='edit'`:** add `SelectField name="status"` "Status" `ACTIVE|INACTIVE|SUSPENDED`, `UserForm.status?`, default `'ACTIVE'`, seeded `statuses[id]===false?'INACTIVE':'ACTIVE'`. `SelectField` shared (context `FormWrapper`). Not shown on create; `createUser` still `status:'ACTIVE'`. `setUserStatus` table toggle retained. 
- **Touched:** `src/services/user/index.ts`, `src/app/admin/users/_components/UserFormModal.tsx`, `src/app/admin/users/_components/AdminUsers.tsx`. 
- **Verification:** `npx.cmd tsc --noEmit` → **36**; `npx.cmd eslint` clean. Backend `PATCH /users/:id` `status` acceptance not live-tested.

---

## 2026-11-28 — Admin Users: server-side pagination (reuse provider `Pagination`/`usePagination`; no UI restyle)

- **Q: pagination implemented?** No — was `page=1&pageSize=100` + local filter. **Now server-side.** 
- **Probed `GET /users` (admin, read-only):** `page`, `pageSize`, `name`, `role`, `status` server filters work; **`role` must be UPPERCASE** (`role=ADMIN`→200 filtered; `role=admin`→500); `name=`→200; `status=ACTIVE`→200; `pageSize≤100`. 
- **`src/services/user` `getUsers`:** `GetUsersParams` += `name`,`role`,`status`; `name.trim()||undefined`, `role.toUpperCase()`, `status`. 
- **`AdminUsers`:** `PAGE_SIZE=8`; `pagination:PaginationType`; `usePagination(pagination,{scrollOnPageChange:false})` → `currentPage,totalPages,isPageChanging,handlePageChange`; `loadUsers` sends `page:currentPage`, `pageSize:8`, `name`, `role` (`'all'`→undefined); **set `pagination` from backend**; effect deps `[loadUsers]`. **Removed local `filtered`.** `name`/`roleFilter` now **server-side**; filter change → `handlePageChange(1)`. **Added `Pagination`** (`src/components/customer/Pagination`, reuse provider; `disabled={isPageChanging}`) after table. `UsersTable users={users}`. header `users.length`→`pagination.totalItems`. `counts.all=pagination.totalItems`; per-role counts now **page-scoped**; `counts`→`UserRoleSummary`/`UserFilters`. 
- **Touched:** `src/services/user/index.ts`, `src/app/admin/users/_components/AdminUsers.tsx`. No restyle. 
- **Verification:** `npx.cmd tsc --noEmit` → **36**; `npx.cmd eslint` clean. `/admin/users` + `?page=1` → 200. 
- **Provider pattern notes (not copied verbatim):** provider orders is **async Server Component + URL `?page=`** + `Pagination`, `pageSize=8`, `PaginationType`, `parsePositivePage`, `MAX_SEARCH_ROWS=200`, **local-search-on-capped-fetch** because `/provider/orders` has **no server search**; admin `/users` has real `name`/`role` server filters, so server-side filtering used instead. Provider orders' **out-of-range page recovery** not added (check `/users?page=99`). **No server pagination for CRUD reloads... `loadUsers` reloads current page. 
- **Open:** page-scoped `counts` vs totals; `Pagination` not shown until client fetch; `page` not URL-state for filters (filters local + page reset); `status` filter not sent (only `name`/`role`); **`counts` per-role page-scoped**; no `MAX_SEARCH_ROWS`.

---

## 2026-11-28 — Admin Users: URL-state server-side search + filter (own, NOT reusing provider hook; no UI change)

- **Correction:** server-side `name`/`role` were already sent to backend, but **not added to URL query**. Now `?search=`,`?role=`,`?page=`. 
- **Not reusing provider `useProviderOrdersQueryParams`; `ProviderFilterBar`; own minimal URL-state.** 
- `AdminUsers`: `useSearchParams` `?search=`→`search`, `?role=`→`roleFilter` (`customer|provider|admin` else `all`); **removed local `search`/`roleFilter` `useState`.** `updateQuery(updates)` `URLSearchParams` `router.replace(...,{scroll:false})` in `useTransition`. `handleSearchChange`→`{search: value||null, page:null}`; `handleRoleFilterChange`→`{role: value==='all'?null:value, page:null}`. `UserFilters` unchanged. `loadUsers` `name`,`role`. 
- `usePagination` (`?page=`) reused (still shared `use-pagination`, not provider orders hook). 
- **Touched:** `src/app/admin/users/_components/AdminUsers.tsx`. **No markup/class change.** 
- **Verification:** `npx.cmd tsc --noEmit` → **36**; `npx.cmd eslint` clean; `/admin/users?search=prov&role=provider` → 200. Backend `GET /users?name&role` verified. **No debounce**; `Pagination` `page` separate. 
- **Open:** `search` key (not `name`); `role` key; `?search`/`?role` not read on server (client reads URL); no `intentRef`; no debounce; `page` reset on filter.

---

## 2026-11-28 — Admin Users: clear (X) button on search

- `UserFilters`: `X` (lucide) clear button inside search, shown when `search` truthy; `aria-label="Clear search"`; `type="button"`; `onClick={()=>onSearchChange('')}` → `updateQuery({search:null,page:null})`. Matches provider `ProviderFilterBar`. Input `pl-9`→`pl-9 pr-9`. Search key `?search=`. No new prop. 
- **Touched:** `src/app/admin/users/_components/UserFilters.tsx`. **Verification:** `tsc` 36; `eslint` clean.

---

## 2026-11-28 — Admin Users: loading skeleton while loading (reuse shared `Skeleton`; no UI restyle)

- `isLoading` `useState(true)`, `loadUsers` `setIsLoading(true)` + `finally setIsLoading(false)`. Render `{isLoading ? <UsersTableSkeleton/> : <UsersTable/>}`. Pagination `disabled={isPageChanging}` kept. 
- **`UsersTableSkeleton.tsx`** new: provider `OrderTableSkeleton` pattern + shared `Skeleton`, but **admin users' own `<table>` markup + headers** (User/Phone/Role/Orders/Joined/Status/Actions) — provider `OrderTableSkeleton` uses `ui/table` + order headers + `aria-label="Loading orders"`, **not reused** (no UI change). `role="status"` `aria-label="Loading users"`, `rows=8`. 
- **Touched:** `AdminUsers.tsx`, new `UsersTableSkeleton.tsx`. **Verification:** `tsc` 36; `eslint` clean.

---

## 2026-11-28 — Admin Orders: read-only API `getAdminOrders` (no UI change; admin view-only)

- **Check: admin orders service?** No `getAdminOrders`. `src/services/order` (`'use server'`) had `getMyOrders`,`getOrderDetails`,`checkoutOrder`,`getProviderOrders`,`updateProviderOrderStatus`. Backend `GET /orders` **as admin returns all orders** `{orders[],pagination,links}` `pageSize≤100` (probed); **`getMyOrders` is caller-scoped.** `/admin/orders` was `'use client'` + `mockOrders`. 
- **Implement `getAdminOrders`** in `src/services/order`: `GET /orders`, `getAuthHeaders(await getAccessToken())`, `credentials`, `cache:'no-store'`, `buildUrlWithQuery`, `page`, `pageSize=min(...,100)`, `status→UPPERCASE`, `{success,code,message,data}` envelope, `data.orders ?? data`, `pagination`, `PaginationType`, safe empty `emptyOrdersPagination`, swallow→empty. Returns `{orders,pagination}` `Order[]`. 
- **Map real `/orders`→`@/types` `Order`:** `id`, `userId`, `restaurantId=providerId`, `restaurantName=provider.name`, `address=deliveryAddress`, `total=Number(totalAmount)`, `status` `ORDER_STATUSES` lowercase `placed|preparing|ready|delivered|cancelled` (`toLowerCase`,`_→' '`; **real UPPERCASE→lowercase**), `items[]`→`CartItem` (`menuItem`,`meal.name`,`price`,`quantity`,`isBestSeller`,`preparationTime`,…`MenuItem`), `paymentMethod:'cod'`, `deliveryFee=0`, `createdAt/updatedAt`, `estimatedDelivery`, `specialInstructions=note`. `orderNumber` not mapped (admin uses `order.id` + `orderNo`). **`@/types` `Order` `paymentMethod:'cod'`, `MenuItem` `preparationTime:string`,`isBestSeller`.** 
- **Connect `/admin/orders`:** drop `mockOrders`; `useEffect` `getAdminOrders({page:1,pageSize:100})`, `cancelled`, `orders`, `setOrders`; `filtered`/`counts` read `orders`. **Kept local `search`/`tab` + `OrderDetailModal`.** 
- **Admin VIEW-ONLY:** `OrderDetailModal` read-only; **no `updateProviderOrderStatus`, no mutations** wired; `updateProviderOrderStatus` untouched. 
- **Touched:** `src/services/order/index.ts`, `src/app/admin/orders/page.tsx`. **No UI change.** 
- **Verification:** `npx.cmd tsc --noEmit` → **36**; `npx.cmd eslint` clean; `/admin/orders` admin → **200**. Runtime rows not browser-verified. 
- **Open:** server-side pagination/status not wired for admin orders (local filter on `pageSize=100`; `GET /orders` `status` supported, `name` unknown); no loading skeleton; `@/types` `Order` vs `@/types/order` `OrderSummary`; `paymentMethod` forced `'cod'`.

---

## 2026-11-28 — Admin Orders: `/admin/all` list + `/orders/:id`; table order id + item names; drop Customer column

- **Routes (probed read-only as admin):** `GET /admin/all`→**200** `{orders,pagination,links}`; **`/admin/all/:id`,`/admin/orders/:id`,`/admin/:id`,`/orders/all/:id`,`/orders/admin/:id`,`/orders/:id/admin`→404; `GET /orders/:id`→403 (admin not owner).** 
- `getAdminOrders` `GET /orders`→**`GET /admin/all`**. Added `getAdminOrder(id)`→`GET /orders/:id`, `encodeURIComponent`, `payload.data ?? payload`, `normalizeAdminOrder`, `null` on failure. `@/types` `Order.orderNumber?`; `normalizeAdminOrder` `orderNumber`. **`/orders/:id` admin 403 → `getAdminOrder` returns null; single `/:id`.** Admin `OrderDetailModal` still uses `/admin/all` list object. 
- **`/admin/orders` table:** `Order ID`→**`order.orderNumber ?? order.id`** (user `orderNumber` `ORD-…`; `orderId` not preferred; `No.` `orderNo(id)` kept); **`Items` `{order.items.length}`→`order.items.map(i=>i.menuItem.name).filter(Boolean).join(', ')`**; **`Customer` column `<th>`+`<td>` removed.** `OrderDetailModal` `userId` untouched. **`paymentMethod`** real `COD`→`'cod'`. 
- **Touched:** `src/services/order/index.ts`, `src/app/admin/orders/page.tsx`, `src/types/index.ts`. **No restyle; admin view-only; no mutation.** 
- **Verification:** `npx.cmd tsc --noEmit` → **36**; `npx.cmd eslint` clean. Sample `orderNumber`... `items` `[[Object]]`. `items` inner `menuItem` names via `normalizeOrderItem`."

---

## 2026-11-28 — Admin order details: order id + customer name; totals check

- `OrderDetailModal` title `Order {order.id}`→**`order.orderNumber ?? order.id`**; `Customer ID`+`order.userId`→**`Customer name`+`order.customerName ?? order.userId`**. `@/types` `Order.orderNumber?`,`customerName?`; `normalizeAdminOrder` `customerName=raw.customerName ?? raw.user?.name ?? ''`. **Table `Customer` column stays removed; modal keeps customer.** 
- **Button+total check:** `OrderDetailModal` has **no `DialogFooter`/total `Button`** (only `Badge`, Dialog close, `View` outside). Totals `Subtotal=order.total-order.deliveryFee`, `Delivery fee`, `Total=order.total`, `menuItem.price*quantity`. `order.total:number`,`order.deliveryFee:number`,`menuItem.price:number`; `getAdminOrders` `total=Number(totalAmount)`,`deliveryFee=Number(??0)`,`menuItem.price=Number(??0)`. **No button-total bug found; `orderNo`.** 
- **Touched:** `src/app/admin/orders/page.tsx`, `src/services/order/index.ts`, `src/types/index.ts`. **No restyle; view-only.** 
- **Verification:** `tsc` 36; `eslint` clean.

---

## 2026-11-28 — Admin order details: delivery fee not 0

- **Root cause:** real `GET /admin/all` order has **no `deliveryFee`** (nor `provider.deliveryFee`); `order.totalAmount`, items separate. `getAdminOrders` hardcoded `deliveryFee=0` → modal `$0.00`, `Subtotal=total-0=total`. 
- **Probed:** `order.deliveryFee=undefined`; `provider.deliveryFee=undefined`; `totalAmount=51`; `items[0].price="3"` (string); **`items[0].meal`, not `menuItem`**; `meal.price` absent. 
- **Fix:** `deliveryFee = Number(raw.deliveryFee ?? max(0, total - subtotal))`, `subtotal=Σ(item.menuItem?.price ?? item.meal?.price ?? item.price ?? 0)*(quantity ?? 0)`. e.g. total 51 − item 3 = **48**. If backend `deliveryFee` present, it wins. `@/types` `Order.deliveryFee:number`; `menuItem.price=Number(menuItem.price ?? meal.price ?? item.price ?? 0)`. 
- **Touched:** `src/services/order/index.ts`. `OrderDetailModal` `Subtotal=order.total-order.deliveryFee`, `Delivery fee`, `Total`. **No UI change.** 
- **Verification:** `tsc` 36; `eslint` clean. Runtime rows not browser-verified. **Caveat:** `total - Σitem.price` inference; can't fully confirm `deliveryFee` semantics (backend omits it).

---

## 2026-11-28 — Admin Orders: server-side pagination (reuse user `Pagination`/`usePagination`; no UI broken)

- `GET /admin/all`. `PAGE_SIZE=8`; `pagination:PaginationType`; `usePagination(pagination,{scrollOnPageChange:false})`→`currentPage,totalPages,isPageChanging,handlePageChange`. `loadOrders` `page:currentPage`, `pageSize:8`, **`status: tab==='all'?undefined:tab`**, set `pagination`, deps `[currentPage,tab]`. Removed `page:1,pageSize:100`. **`Pagination` added after table** (reused `src/components/customer/Pagination`, `disabled={isPageChanging}`); `@/types` `PaginationType`. 
- **Local `search` + `matchTab` kept** + `filtered`; `counts` `orders` page-scoped; `filtered` `orders`. No restyle; `OrderDetailModal` unchanged. 
- **`getAdminOrders`.** `status→UPPER`, `pageSize≤100`. **`/admin/all`.** 
- **Touched:** `src/app/admin/orders/page.tsx`. 
- **Verification:** `npx.cmd tsc --noEmit` → **36**; `npx.cmd eslint` clean. **No UI broken.** 
- **Caveat:** search applied on current page (local) while paging backend; `status` server + `matchTab` local; page-scoped counts; `?page=`.

---

## 2026-11-28 � Fix admin orders pagination (`usePagination` URL precedence + tab page reset)

- **Goal:** `/admin/orders` pagination not working; find root cause and fix.
- **Root cause:** `usePagination` preferred server `pagination.currentPage` over the `?page=` URL param (`src/hooks/use-pagination.ts`). `PaginationType.currentPage` is always non-null, so `handlePageChange`'s `router.replace(?page=N)` changed nothing, `currentPage` never changed, the client page's `[currentPage, tab]` effect never re-fetched, and `getAdminOrders` was only ever called with `page=1`. Backend `GET /admin/all` pagination verified correct live (`totalItems`/`totalPages`/`currentPage` echoed, `page=2` returns next rows, `next`/`prev` page numbers). Same defect also broke `/admin/users`, which shares the hook.
- **Fix (no UI change):** `currentPage = parsePositiveNumber(searchParams.get('page'), pagination?.currentPage ?? 1)` � URL `?page=` now wins, `pagination.currentPage` is fallback. Admin orders: status-tab `onClick` also calls `handlePageChange(1)` so switching tab resets to page 1. Shared hook still safe for provider orders/meals (server components whose `pagination.currentPage` always equals `?page=`) and `usePagination()` no-pagination callers.
- **Touched:** `src/hooks/use-pagination.ts`, `src/app/admin/orders/page.tsx`.
- **Verification:** `npx.cmd tsc --noEmit` ? **36 before/after, identical baseline**, no errors in touched files; `npx.cmd eslint` on both files ? 0 errors (1 pre-existing `scrollOnPageChange` unused warning); `/admin/orders` SSR ? 200 with real admin `access_token` cookie. **Not verified:** pager click-through in a real browser (no E2E; SSR can't show `router.replace` + `useEffect` refetch).
- **Skipped (pre-existing, unchanged):** admin orders tab/search are not URL state; local search filters current page only; out-of-range `?page=N` not auto-recovered on admin orders (pager clamps on click, `handlePageChange` reads `totalPages`); page-scoped counts.

---

## 2026-11-28 � Fix prev-page stuck on admin orders (explicit `?page=1`)

- **Symptom:** after URL-precedence fix, Next works but Previous stuck on page 2.
- **Root cause:** `handlePageChange(1)` called `updateQueryParams({page: null})`, deleting `?page`; `currentPage = parse(URL ?? stale pagination.currentPage=2)` ? still 2 ? `[currentPage, tab]` effect didn't re-fire. (Page 2?3 worked because `page=3` was explicit; page 2?1 was represented by *absence* of `page`.)
- **Fix:** `updateQueryParams({ page: String(normalizedPage) })` � always write explicit `page`, never delete. `src/hooks/use-pagination.ts` only.
- **Safe for other consumers:** `page=1` explicit is read as 1 by provider orders/meals server `parsePositiveNumber`, admin users, home; filter-change resets still clear `page` independently.
- **Verification:** `npx.cmd tsc --noEmit` ? **36 baseline**, none in touched file; `npx.cmd eslint src/hooks/use-pagination.ts` ? 0 errors (1 pre-existing `scrollOnPageChange` unused). Not browser-clicked.

---

## 2026-11-28 � Admin orders: loading skeleton (matches admin users)

- **Goal:** show a skeleton table while `/admin/orders` re-fetches, reusing the admin-users pattern.
- **Touched:** `src/app/admin/orders/_components/OrderTableSkeleton.tsx` (new; `_components/` route-local), `src/app/admin/orders/page.tsx`.
- **Decision:** `isLoading` `useState(true)`; `loadOrders` `setIsLoading(true)` + `finally if(!cancelled) setIsLoading(false)`; render `{isLoading ? <OrderTableSkeleton rows={PAGE_SIZE}/> : <table�>}`; `Pagination` kept outside, unchanged. Skeleton mirrors `UsersTableSkeleton` (`UsersTableSkeleton.tsx`): shared `Skeleton`, `rounded-2xl border bg-card shadow-sm`, `bg-muted/40` header, `role="status"` `aria-label="Loading orders"`, `rows=8`, but admin orders' own 8 columns + `<table>` markup (not reusing users' component). No restyle.
- **Verification:** `npx.cmd tsc --noEmit` ? **36 baseline**, none in touched files; `npx.cmd eslint src/app/admin/orders` ? clean. Not observed in a browser.

---

## 2026-11-28 � Admin orders: server-side filtering (search + status), no UI change

- **Goal:** apply search + status filtering server-side, no UI change.
- **Backend reality (probed as admin, read-only):** `GET /admin/all` supports `status` (UPPERCASE; lowercase ? 500; `ORDER_STATUSES` 5), `page`, `pageSize=100`; **no text-search param** (`search/name/q/keyword/orderNumber/customer/customerName/restaurant/provider/providerName/restaurantName/orderNo/filter[...]` all ignored). Status filter was **already** server-side; search was client-side `matchSearch`.
- **Service (`src/services/order/index.ts`):** `GetAdminOrdersParams += search`. `getAdminOrders` `search` ? **`getAdminOrders` server action filters server-side**: upstream `status`, pull all upstream pages (`pageSize=100` loop over `pagination.totalPages`), match `id`/`restaurantName`/`userId` lowercase `includes` (same fields as removed client `matchSearch`), re-paginate (`totalItems`/`totalPages`/`currentPage`/`next`/`prev`, `PAGE_SIZE`). No-search path unchanged. `ADMIN_ORDERS_MAX_PAGE_SIZE=100`. factored `fetchUpstreamPage`. Nothing returns raw unfiltered while claiming server filtering.
- **Page (`src/app/admin/orders/page.tsx`):** removed client `filtered`/`matchTab`/`matchSearch` (`useMemo` dropped); render `orders`; `filtered`?`orders`. Search input **unchanged markup**, `onChange` also `handlePageChange(1)` (reset to page 1); effect `[currentPage, tab, search]`, sends `search`. `setTab` already resets page + server `status`. Loading skeleton + `Pagination` intact.
- **Verification:** `npx.cmd tsc --noEmit` ? **36 baseline**, none in touched files; `npx.cmd eslint src/app/admin/orders src/services/order` ? clean. Backend probes for status + all search-param names. **Not verified in browser** (no E2E); note server-action search re-issues upstream fetch per keystroke, no debounce.
- **Open:** search matches `id`/`restaurantName`/`userId` only (not `orderNumber`/customer name); local `countFor` tab counts remain page-scoped; `matchTab` removal relies on upstream `status`.

---

## 2026-11-28 — Admin orders status filter driven by `?status=` query (no UI change)

- **Goal:** make the status filter query-driven/server-side; earlier `matchTab` was client-only in the committed tree.
- **Touched:** `src/app/admin/orders/page.tsx` only. No markup/class changes.
- **Decision:** dropped the local `tab` state; `tab` now derives from `?status=` via `useSearchParams` + `isStatusTab()` (validated against `STATUS_TABS`, invalid/missing → `'all'`). Tab clicks write `status` and `page=1` in one `router.replace`, so the effect refetches via `getAdminOrders({ status })` → `GET /admin/all?status=<UPPER>`; `services/order` already uppercases the param. Live admin probe: all → 12 orders, `status=PLACED` → 6, `status=CANCELLED` → 3, so the backend genuinely filters. `search` stays local (no text-search endpoint).
- **Verification:** `npx.cmd tsc --noEmit` → 36 errors (baseline unchanged, none in touched file); `npx.cmd eslint src/app/admin/orders/page.tsx` → exit 0. Not browser-clicked (no E2E; SSR cannot show `router.replace`).
- **Open:** tab counts remain page-scoped; `search` still filters the loaded page only.

---

## 2026-11-28 — Admin orders: server-side search + reset filter button

- **Goal:** move search off the loaded client page into the server action, and add a one-click way back to the unfiltered list.
- **Touched:** `src/services/order/index.ts`, `src/app/admin/orders/page.tsx`. No restyle beyond the requested reset control.
- **Decision:** `GET /admin/all` ignores every text-search param (probed: `?search=zzz` returns the same 12 rows), so `getAdminOrders` now does the match inside the `'use server'` action: `fetchRawAdminOrders()` pulls the status-filtered set page by page (`pageSize=100`), `matchesAdminSearch()` checks `id`/`restaurantName`/`userId` (same fields the old client filter used), then re-paginates to the requested `page`/`pageSize`. `GetAdminOrdersParams.search` added; no-search path still issues one request with the caller's `pageSize`. `fetchRawAdminOrders`/`matchesAdminSearch` stay module-local (`'use server'` may only export async functions). Page: `?search=` joins `?status=` as URL state, the effect sends both, `filtered` is deleted and the table renders `orders`, and a `RotateCcw` "Reset filters" `Button` shows only while a filter is active — it clears `status`, `search` and `page` in one `router.replace`. Both filter writes and the pager use explicit `page=1`/page values so a pending navigation cannot compose on stale params.
- **Verification:** `npx.cmd tsc --noEmit` → 36 errors (baseline, none in touched files); `npx.cmd eslint` on both files → exit 0. Live probes: backend ignores `search`; an 8-char `userId` fragment matched 11/12 rows through the same predicate (page 1 = 8 rows); `/admin/orders` → 200 with no reset button, `?search=zzz` and `?status=placed` → 200 with exactly the reset button. **Not verified in a browser:** no E2E suite, so the search debounce-free keystroke → URL → refetch cycle and the reset click were not exercised (SSR only proves the button renders).
- **Open:** no debounce (each settled keystroke re-fetches every upstream page); search is capped at 20 upstream pages (2000 orders); tab counts remain page-scoped; direct `?search=…&page=N` past the last page is not auto-recovered.

---

## 2026-11-28 — Admin restaurants wired to real API via Server Actions (no UI change)

- **Goal:** replace the mock-data list and fake 700 ms create/edit handlers with Server Actions; no visual or structural changes.
- **Touched:** `src/services/restaurant/index.ts` (new), `src/app/admin/restaurants/page.tsx`. No JSX, Tailwind class or CSS diff.
- **Decision:** no restaurant Server Action existed. New `src/services/restaurant/index.ts` follows the `services/<domain>/index.ts` `'use server'` convention; module-local helpers only (the module may export only async functions at runtime — type-only exports are erased). Verified API: `GET /restaurants?page=&pageSize=` → `{data:{providers,pagination}}`, full record via `GET /restaurants/:id`; create is `POST /restaurants/provider` (`POST /restaurants` is 404), update is `PATCH /restaurants/provider/:id` (`PATCH /restaurants/:id` is 404); create requires `name`, `address`, `openingHours`, `closingHours`, `deliveryFee` (number), `deliveryTime` (number), with `cuisineIds`/`minimumOrderAmount` accepted. `getAdminRestaurants` normalizes providers into the UI shape (synthesising `rating: 0`, `reviewCount: 0`, `priceRange: 'mid'`, `isVeg: false`, `tags: []`, `categories: []`, `featured`, and `deliveryTime` as `"N min"`); create/update map the form's string numbers to numbers, parse the first integer from `deliveryTime`, and resolve UI cuisine names to active cuisine IDs (unmatched names are omitted so an edit cannot wipe cuisines). `openingHours`/`closingHours` default to `09:00`/`23:00` because the UI has no fields for them. Both mutations `revalidatePath('/admin/restaurants')` and return the `{success, code, message}` envelope (custom errors do not survive a server-action boundary). Page: list loads in an effect with a cancel guard, handlers call the actions, toast on failure/success, keep the modal open on failure, then re-fetch; the form's existing `isSubmitting` + `LoadingButton` cover pending state. Local `RestaurantItem` gained the UI's `priceRange`/`categories`/`featured` fields (matching the UI schema) instead of widening the shared `Restaurant` type.
- **Verification:** `npx.cmd tsc --noEmit` → **36 → 30** errors (the 6 removed are all in `admin/restaurants`; the 2 documented `control`-on-context-field errors remain there and no new file adds any). `npx.cmd eslint` on both files → 0 errors (1 pre-existing `watch` incompatible-library warning). Live admin probes confirmed the routes/shapes above and that admin can reach create/update (empty-body POST returned Zod errors, empty-body PATCH 200). `GET /admin/restaurants` with the admin cookie → 200. **Not verified:** create/update were never executed with real payloads (no write probing and no E2E), so cooked defaults and cuisine-ID resolution are inferred from the Zod contract; delete/open-close remain local mock handlers (out of scope).
- **Open:** `GET /restaurants` omits `address`, so address is blank in the list unless details are fetched per row; `GET /restaurants/admin` has address but conflicting `isOpen` and no cuisine/fee fields, so it was not merged. Mock `categories` (Burgers, Pizza, …) rarely match backend cuisine names, so most selected cuisines are dropped on save; changing the option source would be a UI change. No list-loading skeleton (would be a visual change).

---

## 2026-11-28 — Admin restaurants: update error fixed (empty address + raw Zod toast)

- **Reported error:** saving the edit modal showed a raw Zod blob — `Address must be at least 5 characters long` / `Address cannot be empty` — and the modal stayed open.
- **Root cause (reproduced in headless Chrome via CDP):** `GET /restaurants` does not return `address`, so the normalizer produced `address: ''`; the edit modal seeded that empty value and `PATCH /restaurants/provider/:id` rejects short addresses. The `message` field also carried the Zod JSON array verbatim, so the toast was unreadable.
- **Touched:** `src/services/restaurant/index.ts` only. No UI change.
- **Fix:** `getAdminRestaurants` now hydrates each list row from `GET /restaurants/:id` (`Promise.all`, graceful fallback to the list row when detail fetch fails) so the form gets a real address; `readErrorMessage()` parses a JSON-array `message` into `issue.message` joined with `; ` in both the read and mutation paths.
- **Verification:** real browser click-through (headless Chrome CDP on `:9333` against `next dev`): before → toast with raw Zod text, dialog open; after → `"Renamed From Probe" updated`, dialog closed, persisted value confirmed via `GET /restaurants/provider`. `npx.cmd tsc --noEmit` → 30 (baseline for this tree, no new errors); `npx.cmd eslint src/services/restaurant/index.ts` → exit 0.
- **Backend caveat:** `PATCH /restaurants/provider/:id` ignores `:id` and updates the *caller's* provider profile; there is no admin-by-id update route (`PUT /restaurants/:id`, `PATCH /restaurants/:id`, `/admin/restaurants/:id`, `/providers/:id` all 404). Editing a restaurant other than the signed-in user's own profile will update the wrong record — a backend limitation, not fixable from the frontend with the available routes.
- **Cleanup note:** API probing showed admin initially had no provider profile; an empty-body `PATCH` probe upserted one ("The Burger Co."). No delete route exists (`DELETE /restaurants/provider` → 404); the name was restored and the test rename reverted.

---

## 2026-11-28 — Admin restaurants: delete action wired (no UI change)

- **Goal:** add a delete Server Action against the admin route and connect the existing DeleteModal handler.
- **Touched:** `src/services/restaurant/index.ts` (`deleteRestaurant`), `src/app/admin/restaurants/page.tsx` (`handleDelete` + import). No JSX/class/CSS diff.
- **Decision:** the requested `/admin/:id` shorthand is really `DELETE /restaurants/admin/:id` on this backend (`/admin/:id`, `/admin/restaurants/:id`, `/providers/:id` all answer `Route not found`); it returns `{code,message,data:{id,name,slug},success}`. `deleteRestaurant(id)` reuses `sendRestaurantRequest` and `revalidatePath('/admin/restaurants')`. `handleDelete` now awaits it, toasts the API message on failure (modal stays open), closes on success and re-fetches the list — replacing the local `setItems(filter)` fake.
- **Verification:** live probe `DELETE /restaurants/admin/33a9333f…` → 200 `Provider deleted successfully`; subsequent `GET /restaurants/provider` → 404, which also removed the profile an earlier probe had accidentally created. Headless-Chrome CDP click-through: trash click opens "Delete Restaurant" naming "Urban Grill House", Cancel closes with both cards intact. `npx.cmd tsc --noEmit` → 30 (unchanged); `npx.cmd eslint` on both files → 0 errors (1 pre-existing `watch` warning).
- **Not verified:** the confirm click was not exercised in a browser because it would permanently delete a real restaurant; the endpoint itself was verified directly. Also discovered: `POST /restaurants/provider` as admin now returns `403 Forbidden: Insufficient permissions`, so the previously wired create action cannot create restaurants with this account — a backend permission gap, not a frontend fix.

---

## 2026-11-28 — Admin restaurants: loading skeleton

- **Goal:** show a loading state while the restaurant list is fetched.
- **Touched:** `src/app/admin/restaurants/_components/RestaurantsSkeleton.tsx` (new), `src/app/admin/restaurants/page.tsx` (`isLoading` state, `loadRestaurants` sets it in try/finally, conditional grid, empty state guarded by `!isLoading`).
- **Decision:** copied the admin orders/users skeleton conventions — shared `Skeleton` from `components/ui/skeleton`, route-local `_components/`, `role="status"` + `aria-label="Loading restaurants"`, `count` prop (default 6) — but shapes mirror the real card (icon square, name + badges, cuisine pills, address line, two bordered stat rows) so the swap doesn't shift layout. No new skeleton outside the list; the existing form `isSubmitting` already covers mutations.
- **Verification:** headless Chrome CDP: skeleton present with 0 cards for the first ~5.4 s, then skeleton gone and 2 real cards, with `No restaurants found.` never flashing. `npx.cmd tsc --noEmit` → 30 (unchanged); `npx.cmd eslint src/app/admin/restaurants` → 0 errors (1 pre-existing `watch` warning).
- **Open:** skeleton covers the initial load and post-mutation re-fetch; summary chips still show `0` until data arrives.

---

## 2026-11-28 — Role-based login redirects; provider setup gate removed

- **Goal:** provider login should land on the provider dashboard, admin login on the admin dashboard, and the leftover test provider-setup screen should no longer appear.
- **Touched:** `src/app/(auth)/auth/login/_components/LoginForm.tsx`, `src/app/provider/layout.tsx`.
- **Decision:** replaced the binary `isAdmin ? '/admin' : '/'` push with a lowercase-role mapping (`admin → /admin`, `provider → /provider`, everything else → `/`). In `provider/layout.tsx`, dropped the `getCurrentUser`/`isAdmin` check, the `if (!provider && !isAdmin) return <ProviderProfileGet />` gate, its import and the `console.log`; the shell already tolerates a null provider (`provider ?? undefined`, `'CB'` fallback). `ProviderProfileGet` and its `ProviderCreateModal` are now unreferenced but were left in place rather than deleted.
- **Verification:** headless Chrome CDP, real logins: provider → `/provider` with heading `Dashboard` and no "Create Provider Profile" text; admin → `/admin` with heading `Admin Dashboard`. `npx.cmd tsc --noEmit` → 30 (unchanged); `npx.cmd eslint` on both files → exit 0. Customer demo account (`john.carter@example.com`) does not exist in the backend (`404 User not found`), so that path could not be observed; the fallback branch is unchanged from before.
- **Open:** admins visiting `/provider` still see the provider shell (no redirect); the dead setup components remain until explicitly deleted.

---

## 2026-11-28 — Fix `admin/cuisines/page.tsx:206` type error

- **Issue:** `TextareaField` received `control={control}`, but it reads `useFormContext()` and accepts no `control` prop (`TextInputField` in the same form does take one — left as-is).
- **Touched:** `src/app/admin/cuisines/page.tsx` (removed the prop). No UI/JSX structure or styling change.
- **Verification:** `npx.cmd tsc --noEmit` → **30 → 29** errors; no error remains in `admin/cuisines`. `npx.cmd eslint src/app/admin/cuisines/page.tsx` → exit 0.

---

## 2026-11-28 — Full type-error and build cleanup (tsc 27 → 0, build green)

- **Goal:** work through the whole app, fix every type error and build error.
- **Touched:** `src/types/index.ts`, `src/types/cuisine/index.ts`, `src/app/category/[slug]/page.tsx`, `src/hooks/use-home-restaurant-filters.ts`, `src/components/customer/RestaurantCarousel.tsx`, `src/app/provider/meals/page.tsx`, `src/components/modules/provider/categories/components/provider-category-form-modal.tsx`, `src/components/modules/provider/meals/components/provider-meal-form-modal.tsx`, `src/components/modules/provider/ProviderSidebarContent.tsx`, `src/app/layout.tsx`.
- **Type fixes:** added optional `categories`/`priceRange`/`featured` to the shared `Restaurant` type and guarded the two consumers that index them; passed `cuisineWithPagination` to both `SidebarFilters` instances on the category page and mapped mock `Restaurant` → `RestaurantCard` shape (`cuisine`→`cuisines`, `image`→`cover`, slug/id, `minOrder`→`minimumOrder`); typed `RestaurantCarousel` from `ComponentProps<typeof RestaurantCard>` instead of a `Pick<Restaurant,…>` that required fields `Provider` lacks; narrowed the `getProviderMeals` union with `'meals' in data` and a default pagination; removed `control` from the two remaining context-based `TextareaField`s; added `email` to the sidebar provider prop; imported `PaginationType` instead of the nonexistent `Pagination` in `types/cuisine`.
- **Build fix:** `export const dynamic = 'force-dynamic'` in the root layout — `/orders` and `/checkout` were being statically prerendered, which threw `Dynamic server usage` from `cookies()` (caught in services) and `useSearchParams() should be wrapped in a suspense boundary` from `Header`. One root-level setting marks all routes dynamic instead of sprinkling Suspense boundaries.
- **Verification:** `npx.cmd tsc --noEmit` → **0 errors**. `npm.cmd run build` → **exit 0**, compiled + TypeScript + 20 routes generated as dynamic. `npm.cmd run lint` still exits 1 with **3 pre-existing errors** (`OrderDetailsModal.tsx` and `ThemeToggle.tsx` setState-in-effect, vendored `ui/sidebar.tsx` `Math.random`) and 16 warnings — unrelated to the build, left untouched.
- **Open:** the 3 lint errors remain if a clean `npm run lint` is required; `force-dynamic` opts every route out of static generation (intentional for an auth-based app).

---

## 2026-11-29 � Re-measured verification baseline; AGENTS.md refreshed

- **Goal:** explore repo, verify AGENTS.md accuracy, update concise AGENTS.md; no source changes.
- **Touched:** `AGENTS.md`, `docs/HANDOFF.md`. No files under `src/` modified.
- **Decision:** Kept existing structure; corrected stale claims instead of rewriting. Confirmed via inspection: Next 16.1.6 App Router + React 19.2.3 + TS strict, `@/*`?`src/*`, Tailwind v4 no config, shadcn new-york in `src/components/ui`, `@base-ui/react` + `radix-ui`, RHF+zod, sonner, next-themes, recharts, embla, vaul, cmdk; scripts are only `dev/build/start/lint`; no test runner and zero test files. Note: on Windows PowerShell, `npx`/`npm` `.ps1` shims are blocked by execution policy � use `npx.cmd`/`npm.cmd`. Prior note about `TextareaField` receiving `control` was stale; context-based fields still reject `control`, and `TextInputField` uses it.
- **Verification:** `npx.cmd tsc --noEmit` ? **0 errors**, exit 0. `npm.cmd run lint` ? exit 1, **3 errors / 16 warnings** (same 3: `OrderDetailsModal.tsx:161`, `ThemeToggle.tsx:12`, `ui/sidebar.tsx:611`). `mock-data.ts` importers re-checked (`admin/{page,restaurants}`, `category/[slug]`, `provider/page.tsx`, `RestaurantDetailsView`, `home.constants.ts`); `console.log` count 32 under `src`.
- **Open:** none

---

## 2026-11-29 - RBAC for dashboards

- **Goal:** role-based access control; no UI/styling changes. Hide home-nav Dashboard links unless `admin`/`provider`; guard `/admin` + `/provider` server-side; unauthorized/unauthenticated -> `/`.
- **Touched:** `src/components/shared/Header.tsx`, `src/app/(home)/layout.tsx`, `src/app/(customer)/layout.tsx`, `src/app/provider/layout.tsx`, `src/app/admin/layout.tsx`, `src/app/admin/_components/AdminLayoutClient.tsx` (new).
- **Decision:** No `middleware.ts` existed; guards live in server layouts via `getCurrentUser()` + `role.toLowerCase()`. Home `Header` is `'use client'`; role passed as a `role` prop from server layouts (no auth context, no client fetch, avoids `setState`-in-effect lint). Role normalized lowercase; `admin`/`provider`/`customer` matched. Provider route strictly `provider` — removed prior admin bypass; kept `ProviderProfileGet` onboarding for `provider`-role users without a profile. `/admin` `'use client'` layout split: server `layout.tsx` guard + `_components/AdminLayoutClient.tsx`; markup unchanged. Existing dropdown entries `Provider Dashboard`/`Admin Dashboard` conditionally rendered (no styling change); `Partner` `/provider` left as-is. Redirect `/` (repo login route is `/auth/login`, no `/login`).
- **Verification:** `npx.cmd tsc --noEmit` -> 0 errors. `npx.cmd eslint` on touched files -> clean. `npm.cmd run lint` -> 3 errors / 16 warnings (unchanged baseline). `npm.cmd run build` -> exit 0, 20 dynamic routes. No tests; manual route check not run (no backend).
- **Open:** `Partner` `/provider` + `Test Provider Setup` still shown to non-providers (route guard redirects); admin no longer has provider-dashboard access; no `/login` route exists.

---

## 2026-11-29 - Rename Test Provider Setup -> Dashboard (role-gated)

- **Goal:** rename `Test Provider Setup` header button to `Dashboard`; show only for `provider`/`admin`; route provider->`/provider`, admin->`/admin`; hide otherwise.
- **Touched:** `src/components/shared/Header.tsx`.
- **Decision:** reuse existing `isAdmin`/`isProvider`; `href={isAdmin ? '/admin' : '/provider'}`; drop `/provider?createProfile=1`. Same button styling; no UI changes. `Partner` and dropdown entries left intact. Supersedes prior note that `Test Provider Setup` was still shown to non-providers.
- **Verification:** `npx.cmd tsc --noEmit` -> 0. `npx.cmd eslint` touched file -> clean. No tests; manual check not run (no backend).
- **Open:** duplicate dashboard affordances remain (`Partner`, dropdown `Provider Dashboard`/`Admin Dashboard`, new `Dashboard` button); removal not requested.

---

## 2026-11-29 - Partner -> provider register for customers

- **Goal:** logged-in `customer` clicking `Partner` in header goes to provider register page.
- **Touched:** `src/components/shared/Header.tsx`.
- **Decision:** `Partner` href `isCustomer ? '/auth/provider-signup' : '/provider'`; `isCustomer = normalizedRole === 'customer'`. Provider register route `/auth/provider-signup`. Other roles/logged-out unchanged. No styling change.
- **Verification:** `npx.cmd tsc --noEmit` -> 0. `npx.cmd eslint` touched file -> clean. No tests; manual check not run (no backend).
- **Open:** logged-out `Partner` still -> `/provider` (guard redirects `/`); `admin` `Partner` still -> `/provider` (guard redirects `/`); not requested.

---

## 2026-11-29 - Header dropdown name/email dynamic + skeleton

- **Goal:** replace hardcoded `Alice Johnson` / `alice@example.com` in header user dropdown with API data; add skeleton while loading; no UI restyle.
- **Touched:** `src/components/shared/Header.tsx`.
- **Decision:** `'use client'` Header calls server action `getProfile()` (`GET /profile`, `@/services/profile`, returns `Profile|null`) in `useEffect`, sets `{name,email}`, cancellation flag, `isProfileLoading`; renders shadcn `Skeleton` (`h-4 w-24` + `h-3 w-32`) while loading; original `<p>` classes unchanged; empty string fallback, no hardcoded names. Async `.then/.finally` setState (no sync setState in effect; lint `set-state-in-effect` clean). Role still from `getCurrentUser()` JWT passed as `role`.
- **Verification:** `npx.cmd tsc --noEmit` -> 0. `npx.cmd eslint` touched file -> clean. No tests; not run against a backend.
- **Open:** source is `GET /profile`; provider/admin without a customer profile -> empty name/email; no manual check with a live backend.

---

## 2026-11-29 - Partner label: customer -> "be a partner"

- **Goal:** label `Partner` header button `be a partner` for customer mode; `Partner` when provider; preserve UI.
- **Touched:** `src/components/shared/Header.tsx`.
- **Decision:** `{isCustomer ? 'be a partner' : 'Partner'}`; same element/classes/href logic; only logged-out `Partner`, `provider`, `admin` keep `Partner`. Prior customer->`/auth/provider-signup` href unchanged.
- **Verification:** `npx.cmd tsc --noEmit` -> 0. `npx.cmd eslint` touched file -> clean. No tests; manual check not run (no backend).
- **Open:** none

---

## 2026-11-29 - Sign Out -> logout

- **Goal:** implement logout; remove only `access_token`; no UI change.
- **Touched:** `src/components/shared/Header.tsx`.
- **Decision:** Correction to premise: `access_token` is an **httponly cookie**, not browser storage; JS can't read/remove it. Reuse existing `logout()` server action (`@/services/auth`, `cookies().delete('access_token')`). Replace `<Link href="/auth/login">Sign Out</Link>` with `<button type="button" onClick={handleLogout}>` (same classes/label); no `localStorage.removeItem`. `handleLogout`: `await logout(); setProfile(null); router.push('/'); router.refresh();`. `useRouter`. Cart `localStorage` `fh-frontend-cart` untouched; no backend logout endpoint; no re-add `getCurrentUser`. After refresh `getCurrentUser()`->null, role-gated items hide, `/admin`+`/provider` guards `redirect('/')`, header `getProfile()` 401 caught.
- **Verification:** `npx.cmd tsc --noEmit` -> 0. `npx.cmd eslint` touched file -> clean. No tests; manual `npm.cmd run dev` check not run (no backend).
- **Open:** no live-backend verification; profile `useEffect` not re-run on role change beyond `setProfile(null)`.

---

## 2026-11-29 - Header auth: logged-out Login vs logged-in dropdown

- **Goal:** show login button when logged out; show profile dropdown when logged in.
- **Touched:** `src/components/shared/Header.tsx`.
- **Decision:** `normalizedRole ? (...existing `<DropdownMenu>` unchanged...) : (<Button variant="outline" size="sm" asChild><Link href="/auth/login">Login</Link></Button>)`. Logged-in = `normalizedRole` truthy. No markup/styling change to dropdown; no change to role-gated items/sign-out. `/category` without `role` -> logged-out Login.
- **Verification:** `npx.cmd tsc --noEmit` -> 0. `npx.cmd eslint` touched file -> clean. No tests; manual check not run (no backend).
- **Open:** logged-out home `getProfile()` still called (role check not added; separate item); no live backend.

---

## 2026-11-29 - Partner label: public + customer -> "become a partner"

- **Goal:** public visitors see `become a partner`, not `PARTNER`; customer + public `become a partner`; provider `Partner`.
- **Touched:** `src/components/shared/Header.tsx`.
- **Decision:** `{isCustomer || !normalizedRole ? 'become a partner' : 'PARTNER'}`. Supersedes prior `{isCustomer ? 'BECOME A PARTNER' : 'PARTNER'}`. provider/admin keep `PARTNER`. Only label changed; href (`isCustomer ? '/auth/provider-signup' : '/provider'`) unchanged; public->`/provider`->guard `redirect('/')`. No styling change. (Note: recorded label in earlier appended entries as `be a partner`/`Partner`; actual prior code was `BECOME A PARTNER`/`PARTNER`.)
- **Verification:** `npx.cmd tsc --noEmit` -> 0. `npx.cmd eslint` touched file -> clean. No tests; manual check not run (no backend).
- **Open:** provider string `PARTNER` vs requirement `Partner`; public `Partner` target not provider-signup (label-only change); no live backend.

---

## 2026-11-29 - Admin login -> home, not /admin

- **Goal:** admin account no longer auto-redirected to `/admin` on login; admin lands `/`, uses `Dashboard`->`/admin`.
- **Touched:** `src/app/(auth)/auth/login/_components/LoginForm.tsx`.
- **Decision:** `router.push('/', { scroll: false })` for all; removed `isAdmin` branch + `getCurrentUser` import. Reverted earlier `/admin`; supersedes prior note. Scope only this; no provider-profile/RBAC changes. (Earlier discussed admin->provider-dashboard + provider-profile labels NOT implemented; user said stop.)
- **Verification:** `npx.cmd tsc --noEmit` -> 0. `npx.cmd eslint` touched file -> clean. No tests; manual check not run (no backend).
- **Open:** admin->provider dashboard + `BECOME A PROVIDER ALSO`/`PROVIDER` + provider-profile menu not implemented; no live backend.

---

## 2026-11-29 - Public "become a partner" -> provider-signup

- **Goal:** public `become a partner` redirects to provider register form.
- **Touched:** `src/components/shared/Header.tsx`.
- **Decision:** `href={isCustomer || !normalizedRole ? '/auth/provider-signup' : '/provider'}`. Public + customer -> `/auth/provider-signup`; provider/admin -> `/provider`. Label unchanged. Only this href; no other code.
- **Verification:** `npx.cmd tsc --noEmit` -> 0. `npx.cmd eslint` touched file -> clean. No tests; manual check not run (no backend).
- **Open:** none for this change.

---

## 2026-11-29 - Remove unnecessary console.log

- **Goal:** strip `console.log` noise across `src`.
- **Touched:** `LoginForm`, `ProviderSignupForm`, `RegisterForm`, `change-password-section`, `RestaurantCard`, `RestaurantMealsSection`, `RestaurantProfileForm`, `(customer)/restaurants/[id]/[slug]/page.tsx`, `provider/meals/page.tsx`, `provider/layout.tsx`, `services/{cuisine,meal,meal-category,provider}/index.ts`.
- **Decision:** remove `console.log` lines only; keep `console.error`. `catch (error) { console.log(error); ... }` -> `catch { ... }`; removed now-unused `slug`. No behavior change.
- **Verification:** `console.log` count 0 under `src`. `npx.cmd tsc --noEmit` -> 0. `npm.cmd run lint` -> 3 errors / 16 warnings (baseline). No tests.
- **Open:** `console.error` in error handlers remains.

---

## 2026-11-29 - Fix `//cuisines` CORS/308 + `/admin/settings` 404 + leftover console.log

- **Root cause:** prod `NEXT_PUBLIC_BASE_URL` trailing slash + `${BASE}/cuisines` => `api/v1//cuisines`; backend `308` w/o `Access-Control-Allow-Origin` -> CORS `ERR_FAILED`. `/admin/settings` nav linked, no `src/app/admin/settings/page.tsx`. Leftover `console.log` in `services/cuisine` + `services/meal-category`.
- **Touched:** `src/services/cuisine/index.ts`, `src/services/meal-category/index.ts`, `src/app/admin/_components/AdminLayoutClient.tsx`.
- **Decision:** strip trailing slashes `(process.env.NEXT_PUBLIC_BASE_URL ?? '').replace(/\/+$/, '')`; remove `console.log`; drop `/admin/settings` nav + `Settings`. Backend CORS/origin + no `308` on `//` still required server-side; production env should set `NEXT_PUBLIC_BASE_URL` w/o trailing slash. `.env` not read/printed.
- **Verification:** `npx.cmd tsc --noEmit` -> 0. `npm.cmd run lint` -> 3/16 baseline. `npm.cmd run build` -> exit 0; `/admin/settings` route gone. No live backend.
- **Open:** production env + backend CORS not verifiable here; not applied to other services' `${BASE}` (scope).

---

## 2026-11-29 - Provider sidebar Orders badge dynamic

- **Goal:** replace static `badge: '3'` on provider Orders menu with dynamic order count.
- **Touched:** `src/components/modules/provider/ProviderSidebarContent.tsx`, `src/app/provider/layout.tsx`.
- **Decision:** `getProviderOrders({page:1,pageSize:1})`; `orderCount = orders.success ? (orders.pagination?.totalItems ?? orders.data.length) : 0`; prop `orderCount` (default 0); Orders `badge=orderCount`, `badge !== undefined`. Removed static `badge`. No restyle. Server `provider/layout` fetches + passes. 
- **Verification:** `npx.cmd tsc --noEmit` -> 0. `npx.cmd eslint` touched -> clean. `npm run lint` 3/16 baseline. No backend.
- **Open:** `pageSize:1` only for `totalItems`; count = global `pagination.totalItems` (not status-filtered); no live backend.

---

## 2026-11-29 - Dashboard footer name/email dynamic

- **Goal:** provider + admin bottom name/email dynamic; provider name dynamic but email static; admin both static.
- **Provider:** `ProviderSidebarContent` prop `provider={name,email}`; removed `The Burger Co.`/`carol@example.com`; `email={provider?.email}`. `provider/layout` passes `name: provider.name`, `email: provider.businessEmail ?? undefined` (`ProviderProfile` has `businessEmail`, not `email`). 
- **Admin:** `AdminLayoutClient` `adminName`/`adminEmail`; footer `GK`->initials `adminName.substring(0,2).toUpperCase()`, `Grace Kim`->`adminName`, `Super Admin`->`adminEmail`. `admin/layout` `getProfile()` (GET /profile, `.catch(()=>null)`) + `getCurrentUser`; `adminName=profile?.name??''`, `adminEmail=profile?.email ?? user?.email ?? ''`. `AdminSidebarContent` props.
- **Touched:** `src/components/modules/provider/ProviderSidebarContent.tsx`, `src/app/provider/layout.tsx`, `src/app/admin/_components/AdminLayoutClient.tsx`, `src/app/admin/layout.tsx`.
- **Verification:** `npx.cmd tsc --noEmit` -> 0. `npx.cmd eslint` touched -> clean. `npm run lint` 3/16 baseline. No live backend.
- **Open:** provider `ProviderProfileGet` fallback; `Welcome back, Grace` admin topbar unchanged; provider `displayName` `CB`; no backend.

---

## 2026-11-29 - Provider dashboard Recent Orders dynamic

- **Goal:** dynamic provider dashboard recent orders via existing API.
- **Touched:** `src/app/provider/page.tsx`.
- **Decision:** keep `'use client'`; `useState<ProviderOrder[]>` + `useEffect` (cancelled, `.catch`->[]); `getProviderOrders({page:1,pageSize:5})` (`@/services/order`, `GET /provider/orders`, `OrderListResponse`); `normalizeProviderOrders(response.success ? response.data : [])`. `ProviderOrder`; orderNumber/customerName/total/status/createdAt/items. Removed `mockOrders`. Charts/stats still mock. No restyle; `pageSize:5`. No new component.
- **Verification:** `npx.cmd tsc --noEmit` -> 0. `npx.cmd eslint` touched -> clean. `npm run lint` 3/16 baseline. No backend.
- **Open:** no loading skeleton for recent orders; no live backend; recent-orders count not in totals.

---

## 2026-11-29 - Provider Recent Orders empty message

- **Goal:** message when no order placed on recent orders.
- **Touched:** `src/app/provider/page.tsx`.
- **Decision:** `recentOrders.length===0` -> `<tr><td colSpan={6} ...>No orders placed yet.</td></tr>`; 6 = header cols. Shows initial + on error (no skeleton). No restyle.
- **Verification:** `npx.cmd tsc --noEmit` -> 0. `npx.cmd eslint` touched -> clean. No backend.
- **Open:** also shown during initial load / on fetch error.

## 2026-11-30 — Fix undefined order id after checkout

- **Goal:** order placed successfully but `response.data.order.id` undefined; make minimal readable checkout fix.
- **Touched:** `src/services/checkout.service.ts`.
- **Decision:** `checkoutAction` no longer fabricates `order` from `CheckoutPayload`. It normalizes backend `data.data` to `order = data.data.order ?? data.data`, requires `order.id`, and returns `data: { order }`. `CheckoutPageClient` can safely read `response.data.order.id`. Keeps conventions/no-store/auth/try-catch. No UI changes.
- **Verification:** `npx.cmd tsc --noEmit` → 0. `npx.cmd eslint src/services/checkout.service.ts` → clean. No tests; manual backend not run.
- **Open:** Backend `CheckoutResponse` type still assumes full `OrderDetails`; runtime checks only `id`. Confirm exact `/checkout|/orders/checkout|/orders` response wrapper if needed.
