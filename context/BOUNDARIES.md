# Frontend dependency matrix

| Consumer | Allowed | Forbidden |
| --- | --- | --- |
| App shell | Public feature exports, shared components, locale initialization | Feature internals and business decisions |
| Landing and demo | Shared components and local demo state | Private APIs, real shop metrics and production mutations |
| Auth and business-profile | Their own APIs and shared | App imports and access decisions derived only from URLs |
| Products, inventory, customers, orders | Own feature API, hooks and shared types. Orders may consume public product and customer selectors | Private repositories, stock arithmetic and cross-feature deep imports |
| Dashboard | Analytics public views and shared | Recomputing sales from paginated orders |
| Sales Assistant | Own handover API and shared | Browser-held bot credentials |
| Analytics and settings | Own APIs and shared | Writes to operational data from analytics |
| Shared | Shared only and third-party libraries | App, features, locale bundles and backend source |
| Locales | Resource files and i18next | App, features and shared |

Use app-level composition when two features would depend on each other. UI passes events into hooks. Only feature API files call the shared client. Feature contracts expose named exports through index.ts. Keep schema generation isolated from server code.

## Enforcement plan

ESLint discovers feature directories and applies no-restricted-imports to each. The Vitest check in tests/integration/boundaries.test.ts resolves alias and relative TypeScript imports and reports private imports, layer violations, direct HTTP access and cycles. Vite handles stylesheets. Run the suite locally and in PRs.

Keep businessId in each private key, including analytics and AI results. Cancel old reads before clearing cached records on logout or switch. Exercise a delayed response in a two-business test. A demo URL must never select real data.
