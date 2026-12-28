# Ordexa frontend delivery plan

The 20-day target allows overlapping work. Build against reviewed DTOs and deterministic test fixtures while server endpoints are in progress. Enable production screens only after integration checks.

| Phase and days | Priority and areas | Acceptance |
| --- | --- | --- |
| 1 · 1–2 | P0 · context, README, AGENTS | Record both baselines, scope and migration risks. Await approval and Strivo source location if available. |
| 2 · 3–5 | P0 · app/router, providers, guards, shared/api, auth, eslint.config.js, CI | Preserve demo, introduce Ordexa branding, verify login, logout, expiry, cache isolation, generated contract, import restrictions and protected navigation. |
| 3 · 5–9 | P0 · business-profile, products, inventory, customers, orders | Verify forms, category and variant management, stock movements, status actions, retry keys and conflict recovery. |
| 4 · 7–11 | P0 · sales-assistant | Show bilingual handover, verified conversations and order status. Test denied access and retries. |
| 7 · 15–17 | P0 · dashboard, analytics, locales, styles, tests | Reconcile real metrics, test both languages and themes, mobile navigation, accessibility and full browser workflows. |
| 8 · 18–20 | P0 · Dockerfile, nginx, workflows | Verify image, SPA routing, API proxy, coordinated release, rollback, UAT and launch documentation. |

For each phase record objective, touched paths, checks, results and unresolved failures in the [tracker](progress-tracker.md). The contract, ownership and stock tests take priority over scenario comparison.

## Telegram contract alignment — 28 December 2026

- [x] Consume platform shop links and transport health; remove frontend environment setup instructions.
- [x] Keep account pairing scoped to the active shop, allow member connection checks, and reserve configuration writes for owners.
- [x] Display recorded Telegram order customer, phone, items, status and server total; retain draft review as a fallback.
- [ ] Verify authenticated shop switching and real Telegram delivery against a running backend. See the tracker for local test results.

## Preorder acceptance

- Phase 3 · Orders and Customers — add a scoped preorder queue, filters, history, changed-price review, cancellation and conversion to a linked NEW order.
- Phase 4 · Sales Assistant — provide bilingual opt-in, quantity review, receipt, customer-only tracking and cancellation.
- Phase 7 · Verify duplicate submission, timeout recovery, unauthorized records, cancellation racing conversion, changed price and a competing sale. Confirm waiting preorders stay out of sales and stock totals.

## Phase 7 demo

- [x] Show a bilingual dashboard with a top bar and responsive cards. Keep sample business records in tests only.
- [ ] Confirm sales recognition and connect authorized business metrics and operational workflows before enabling live data, charts or task links.

## Business Profile

- [x] Deliver bilingual demo profile setup, edits, optional logo, products, contacts and links. Verify local storage recovery and Dashboard integration.
- [ ] Connect authenticated profile reads, updates and logo storage after backend support and capability checks are available.

## Admin demo

- [x] Provide a bilingual, responsive admin preview at `/admin/demo`. Keep the dashboard entry under Demo account. Keep the production admin guard closed.
- [x] Use fictional records for businesses, users, access changes, AI usage and limits. Include settings, a local activity log and confirmed demo reset.
- [ ] Before enabling real administration, agree on the platform API, server-side permission checks, durable audit storage and usage enforcement with the backend team.

## Live shop workflow integration

Implemented authenticated customer search/detail/create/edit/delete and CSV export in the live directory, plus catalog, warehouse and stock-adjustment API adapters. Live order reads, creation and transitions use the backend APIs and idempotency headers; the `demo` routes retain their sample data and UI behavior. Frontend bundle, changed-file ESLint and nine focused inventory/order tests pass. The latest global typecheck is blocked by an unrelated unused `live` variable in the already-modified admin directory page, and full frontend tests still report unrelated import-boundary failures. Live database behavior and migration rollout remain pending.

## Public Seller Ops landing — 24 December 2026

- [x] Rewrite English/Myanmar landing copy for seller-operated confirmed-chat intake through Telegram, item lookup/custom items, automatic stock deduction and delivery/COD tracking.
- [x] Ship monochrome three-step UI previews and an accessible animated SVG badge respecting reduced motion.
- [x] Verify responsive Chrome behavior, existing demo navigation, TypeScript, build and landing tests; record repository-wide test/format limitations in the tracker.
- [ ] Verify the finalized flow against the live Telegram/backend implementation separately from this illustrative landing page.

## Telegram Integration status - 27 December 2026

- [x] Show backend configuration/check status, read-only business ID and webhook path in the existing Telegram Bot page.
- [x] Show recent API-backed pending drafts with loading, empty, error and retry states; explain that receipt and order-sync history are unavailable.
- [x] Remove frontend bot-token collection and token payloads; retain backend-only credential checks and existing pairing/enable controls.
- [x] Cover demo isolation, business mismatch rejection, tenant query separation and English/Myanmar labels.
- [ ] Publish a backend receipt/order-sync history endpoint and verify real Telegram delivery with an authenticated owner.
