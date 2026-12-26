# Frontend development

Use Node 22 and pnpm 10.0.0 to match CI and package.json. Run from the frontend root.

```sh
pnpm install --frozen-lockfile
cp -n .env.example .env.development
pnpm dev
```

Open http://localhost:5173 for the landing page and /app/demo/dashboard for the local preview. Vite proxies /api to port 3000. The starter API cannot yet authenticate users. Use only public configuration in VITE variables.

## Clerk first milestone

Set `VITE_CLERK_PUBLISHABLE_KEY` to the publishable key for the intended Clerk application. Never put a Clerk secret key in a `VITE_*` variable. Production builds must not rely on demo data or demo routes. Clerk sign-in and sign-up use the SDK when the publishable key is present; its session token is sent to `/auth/sync` and subsequent authenticated API requests. New owners can create an organization, which provisions a shop with a seven-day trial.

Before production, configure the Clerk production instance to allow public sign-up, verified email sign-in, and organization creation. The backend starts the trial when it first provisions the shop and blocks business-scoped API requests after expiry. The expired-trial screen currently explains manual renewal; online billing is not connected.

Enable Clerk Organizations in that application's dashboard before using the organization switcher. The frontend maps the active Clerk organization to an API business by matching their slugs; the API must return that business from `/auth/sync`. The current frontend contract has no organization-ID mapping or business-creation endpoint, so unlinked organizations stay on onboarding rather than falling back to an arbitrary business. Dashboard queries reuse the existing client for `GET /businesses/{id}/dashboard`; neither `/auth/sync` nor that dashboard route is declared in the current API snapshot, so confirm both with the backend before live verification.

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test:ci
pnpm api:generate
git diff --exit-code -- src/shared/api/generated/schema.ts
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Use [GitHub Flow](GIT_WORKFLOW.md) with focused Conventional Commits, required checks and review. Follow the [test strategy](TESTING.md) and [contract process](API_INTEGRATION.md). Document actual verification and remaining risks in the [tracker](progress-tracker.md).
