# Frontend delivery

## Vercel web projects

`vercel.json` sends browser routes to the Vite entry point so direct visits to workspace routes load the SPA. Create separate Vercel projects for staging and production from this repository, with the project root set to this directory and the framework set to Vite. Use each project's staging or production domain as its stable public origin.

Set these build environment variables in each Vercel project:

| Variable | Value |
| --- | --- |
| `VITE_API_BASE_URL` | The matching Render service URL plus `/api/v1` |
| `VITE_CLERK_PUBLISHABLE_KEY` | The publishable key from that environment's Clerk instance |

The API URL and Clerk publishable key are public browser configuration. Never add Clerk secret keys, database URLs, bot tokens, or other credentials to Vercel `VITE_*` variables. Deploy the reviewed staging commit to staging and promote a reviewed `main` commit to production; use a test Clerk instance for staging and a separate live instance for production. Add the exact Vercel domain to the matching Render service's `CLERK_AUTHORIZED_PARTIES` and the Clerk instance's allowed origins. Avoid unrestricted preview domains for authenticated deployments.

Deployments remain blocked until the Vercel projects and stable domains exist and their environment variables are configured. Vercel deployment and live sign-in are not verified by a local build.

The multi-stage Dockerfile installs the pnpm lock on Node 22 and serves the Vite build from Nginx. nginx/default.conf provides SPA fallback, /health, asset caching and /api/ forwarding. Only public configuration belongs in VITE variables. The current tag workflow publishes GHCR images. CI runs build and schema drift checks.

## Container verification

Start backend Compose first to create business-network and register the backend alias. The frontend Compose project uses that external network. Supply VITE_CLERK_PUBLISHABLE_KEY at build time. Production tags require a GitHub repository variable with the live publishable key. Clerk secret keys belong exclusively on the API server. Keep the API container private. Check the browser origin against the server allowlist, including the port for local development.

The container renders the Nginx template with ORDEXA_API_RATE (default 20r/s per peer IP with a 40 request burst). Excess requests return 429. If adding a host reverse proxy, apply per-client limits at the public edge or configure real IP handling for that trusted proxy alone. Never trust forwarding headers from arbitrary clients. Verify /health, direct deep links, response headers and API forwarding in the built image.

## Proposed production release

The backend repository owns production Compose, migrations and the release procedure. Frontend main merges should publish a SHA-tagged image after protected CI. Pass its digest to a restricted SSH release command using a pinned host identity. Serialize both repositories on the same host lock. Keep the current API digest when deploying only the SPA. Verify TLS, /health, API readiness, real session and deep links. Restore the last compatible image pair if verification fails.

Use an Ubuntu reverse proxy with Let's Encrypt and private service networks. Keep PostgreSQL off public ports. Both images have been built locally. Production TLS, automated rollback and off-site recovery still require verification.
