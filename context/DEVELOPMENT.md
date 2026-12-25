# Frontend development

Use Node 22 and pnpm 10.0.0 to match CI and package.json. Run from the frontend root.

```sh
pnpm install --frozen-lockfile
cp -n .env.example .env.development
pnpm dev
```

Open http://localhost:5173 for the landing page and /app/demo/dashboard for the preview. Vite proxies /api to port 3000. The starter API cannot yet authenticate users. Use only public configuration in VITE variables.

## Clerk first milestone

Set `VITE_CLERK_PUBLISHABLE_KEY` to the publishable key for the intended Clerk application. Never put a Clerk secret key in a `VITE_*` variable. The app keeps the public demo routes available without Clerk configuration. Clerk sign-in and registration use the SDK when the publishable key is present; its session token is sent to `/auth/sync` and subsequent authenticated API requests.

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
