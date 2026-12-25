# Testing Strategy

## Stack

- **Unit & Component Tests**: Vitest + React Testing Library (`jsdom`)
- **API Mocking**: Mock Service Worker (MSW) in `tests/mocks/`
- **End-to-End Tests**: Playwright in `tests/e2e/`

## Commands

```sh
pnpm test           # Watch mode
pnpm test:ci        # Single run (CI)
pnpm test:coverage  # V8 coverage report
pnpm test:e2e       # Playwright E2E tests
```

## Conventions

- Co-locate unit/component tests inside feature modules (`src/features/<feature>/tests/*.test.tsx`) or alongside shared/app files (`src/shared/**/*.test.ts(x)`, `src/app/**/*.test.tsx`).
- Keep E2E scenarios in `tests/e2e/*.spec.ts`.
- Verify both English (`en`) and Myanmar (`my`) rendering, keyboard accessibility, and mobile/desktop layouts for UI components.
- Never claim tests pass without executing them after the final edit.

## Ordexa acceptance

The existing smoke test covers language selection and demo navigation. Add login, invalid forms, server errors, authorization, logout and cache isolation before opening private routes. Exercise product variants, empty inventory, order transitions, duplicate actions and stock conflicts. Test report provenance and seven-day plan generation with deterministic MSW responses. Verify loading, empty, failure and retry states. Test mobile drawer focus, keyboard use, both themes and both languages. Reserve a separate integration run for real API compatibility.

## Connected browser verification

Run the backend's `test:stack` against a dedicated local ordexa_stack database after migration. Set ORDEXA_BROWSER_TEST to the absolute path of this repository's `tests/stack/local.mjs`. The test launches Vite on 127.0.0.1 port 5195 and uses installed Chrome. It substitutes Clerk at test boundaries and uses the real HTTP service and database. The test creates fictional records and retains them in the test shop.

For a development deployment, set ORDEXA_TEST_ENV to development, ORDEXA_TEST_URL to the frontend origin and ORDEXA_OWNER_STATE to a fresh Clerk test user's Playwright storage state file outside the checkout. Optionally supply ORDEXA_ADMIN_STATE for a second session with recent MFA. Run `node tests/stack/owner.mjs` using dedicated test accounts. This checks an existing session and does not exercise registration or MFA enrollment. Never commit session state files.

Refresh the partial API snapshot with `node scripts/sync-api.mjs ../all-in-one-management-backend/contracts/openapi.json` followed by `pnpm api:generate`. The script preserves legacy types while importing published operations relative to the shared client's API base. CRUD and admin contract coverage is still incomplete.

### Clerk development permissions

Run `node tests/stack/permissions.mjs` with ORDEXA_TEST_ENV=development, ORDEXA_TEST_URL set to a trusted frontend origin with a same-origin API proxy, and ORDEXA_BUSINESS_ID set to the first test shop UUID. Supply private Playwright storage state files via ORDEXA_OWNER_STATE, ORDEXA_MANAGER_STATE and ORDEXA_STAFF_STATE for that shop, plus ORDEXA_OTHER_STATE for the second shop owner and ORDEXA_ADMIN_STATE for a platform administrator with recent MFA in the second shop. Each account must already have an active Clerk organization. Keep files outside Git and refresh expired sessions.

The browser checks six routes with each identity. Anonymous requests must return 401. The second shop owner must receive 403 throughout. The platform administrator must have access only to the admin route in this set. This checks existing sessions. Verify MFA separately by requesting admin access before and after second-factor verification.

For hosted verification, first confirm an isolated development target, then deploy the backend Prisma migrations with the migration connection. Run the backend hosted preflight with separate restricted runtime credentials. Start Nest with the hosted runtime connection, then repeat the permissions and owner tests. Match the emitted SKU against the hosted order, stock and customer records using Supabase MCP. Verify protected tables deny direct client reads and record the result before considering release.

### Core release checks

Set ORDEXA_CHROME_CHANNEL=chrome to use installed Chrome and ORDEXA_E2E_ORIGIN to a running application origin. Run the dashboard, business-profile, admin, inventory, orders, performance and smoke specs both with the development Clerk publishable key and with it empty. An unauthenticated protected page shows Clerk sign-in or the local unavailable state. It must never expose protected records.

Run `node tests/stack/commerce.mjs` using the development owner state and shop UUID from the permission suite. Use only a dedicated fixture shop. This issues browser API calls, creates, edits, exports and removes a new test customer, and leaves an identifiable test product, variant, stock history, order customer and cancelled order. It checks replay with the same command key and restoration of reserved inventory.
