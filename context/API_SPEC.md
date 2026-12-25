# Ordexa API compatibility

The [browser snapshot](../contracts/openapi.json) declares OpenAPI 3.1.0 with /api/v1 as the base. Backend 73de775 declares OpenAPI 3.0.3 with GET / only. The six browser paths are expectations awaiting server support.

| Consumer | Required shape or behavior |
| --- | --- |
| GET /health | API health response, independent of Nginx /health |
| POST /auth/login and /auth/register | Validated input, cookie session and data with user, businesses and capabilities |
| GET /auth/me | Same session structure, 401 if expired |
| POST /auth/logout | Revoke session, handle 204 and clear cached data |
| GET /businesses | Verified memberships for scope selection |

## Migration sequence

1. Preserve the current snapshot while the backend implements compatible routes and derives Swagger from validated response DTOs. Replacing it with the greeting-only document would break auth and error type imports.
2. Compare effective URLs, methods, response codes, required fields, error payloads, auth and CSRF handling. Agree on compatible optional fields and retain existing aliases during transition. Require approval and a versioning plan for breaking changes.
3. Pin the reviewed backend commit and artifact checksum in the contract update. Regenerate and compile all consumers. CI checks a clean regenerated diff. Verify login, logout, expiry and scope switching against a real test server before release. [Generation workflow](API_INTEGRATION.md)
4. Adopt /business-profile, /products, /inventory, /customers, /orders and /analytics incrementally. Then add /sales-assistant, /marketing-analyst and /marketing-planner. Each proposal needs an implemented server operation before a production screen uses it.

## Transport expectations

Use authenticated same-origin requests and CSRF protection for cookie writes. Send one Idempotency-Key per logical creation, adjustment or transition, retaining it across uncertain retries. Use data and collection meta with page, pageSize and total. Use canonical whole-MMK strings and UTC timestamps. Keep search, filters and sort in URL state.

Normalize error.code, message, optional details and requestId. Localize known codes. On 401 clear expired state, on 403 show denied access, on 404 show unavailable records, on 409 refresh stale data and explain conflicts, on 400/422 show field errors, and on 429 respect retry guidance. Keep unexpected errors generic with a support reference. Never render provider text as HTML.

## Proposed preorder contract

Orders owns /orders/preorders under /api/v1. Consume generated list and detail DTOs, filter by status, and issue owner convert or cancel commands with a stable key. Display WAITING, CONVERTED or CANCELLED and a linked order ID after conversion. Treat quote changes and insufficient availability as recoverable conflicts. Customer creation, quote acceptance, tracking and cancellation use the verified Telegram session. Browser requests never assert a Telegram identity.

The current snapshots lack these endpoints. Add the reviewed backend artifact and generated types together after live authorization and replay tests.

## Live administration, profile and employee slices

The application now has authenticated clients for the following backend paths:

- `/admin/me`, `/admin/dashboard`, `/admin/users`, `/admin/users/:id`, `/admin/businesses`, `/admin/businesses/:id`, `/admin/memberships`, `/admin/administrators`, `/admin/audit-logs` and `/admin/settings`.
- `/businesses/:businessId/profile` for member reads and owner updates.
- `/businesses/:businessId/members` for owner-only employee reads and updates to an existing non-owner member's role or access status.

`/admin/demo` continues to use browser-local fictional records. The protected `/admin` route calls `/admin/me`; platform authorization and recent MFA are enforced by the backend. Live AI views show job request/failure counts and enforced per-business monthly request limits; monthly counters follow the backend's UTC window. Token usage, dollar cost and feature-specific limits remain explicitly unavailable. The Employees workspace keeps the demo placeholder and only loads API data for a real business. Profile and employee queries include the active business ID. Employee role updates synchronize the Clerk organization role server-side; access suspension remains a local business-membership control.

These new operations are not yet represented by the checked-in OpenAPI snapshot or generated schema. Keep manual release claims limited until the shared artifact is reconciled and authenticated HTTP integration checks pass. No live Clerk or Supabase verification has been performed.
