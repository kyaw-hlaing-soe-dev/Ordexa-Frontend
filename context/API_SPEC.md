# Ordexa API compatibility

The [browser snapshot](../contracts/openapi.json) uses OpenAPI 3.0.3. Keep it in sync with the reviewed backend snapshot.

## Contract changes

1. Run `node --import tsx scripts/generate-openapi.ts` in the backend. Review the contract diff and check external callers before removing any operation.
2. Copy the reviewed artifact to `contracts/openapi.json`. Run `pnpm api:generate` and commit the snapshot and generated types together.
3. Run type checks, unit tests, browser tests and the local API stack. A second generation must leave a clean diff.

Marketing and Performance are retired. Dashboard and Sales Overview remain active. Admin settings support assistant preferences and monthly limits. The backend reads legacy settings without returning obsolete keys. Coordinate rollout with the API because older clients may still submit those keys.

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
