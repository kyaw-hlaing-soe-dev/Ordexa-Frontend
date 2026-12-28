# Ordexa web architecture

[Audit](AUDIT.md) records the baseline. The target is a bilingual React SPA for one shop, served alongside a versioned NestJS API. The API resolves ownership, computes totals, authorizes actions and persists records. The browser displays server results and collects input.

```mermaid
flowchart LR
  Browser --> Router
  Router --> Demo[Local test fixtures]
  Router --> Guard[Verified workspace]
  Guard --> Features[Feature pages]
  Features --> Hooks[Query hooks]
  Hooks --> Client[Feature API and shared HTTP client]
  Client --> API[NestJS REST]
  API --> DB[(PostgreSQL)]
```

## Proposed layout

| Location | Responsibility |
| --- | --- |
| src/main.tsx and src/app/App.tsx | BrowserRouter, global styles and provider composition |
| src/app | Router, guards, layouts, providers, error pages and application configuration |
| src/features | landing, auth, business-profile, dashboard, products, inventory, customers, orders, analytics, sales-assistant and settings as delivered |
| src/shared | HTTP transport, generated types, reusable UI, feedback, forms, charts, utilities and preference store |
| src/i18n, src/locales and src/styles | Existing en/my namespaces, i18next initialization and CSS variables |
| tests | MSW fixtures, integration checks and Playwright journeys |
| contracts and nginx | Reviewed API snapshot and Nginx configuration |

Use feature index.ts exports. Orders can grow api, components, hooks, pages, schemas, types, utils and tests as needed. Keep small features flat. Add files with working behavior. Preserve the existing entry points and locale paths to reduce migration risk.

## Screen data flow

```mermaid
sequenceDiagram
  actor Owner
  participant Page
  participant Query
  participant API
  Owner->>Page: Confirm order
  Page->>Query: Submit order ID and stable action key
  Query->>API: POST confirm with credentials and key
  alt Committed
    API-->>Query: Order DTO and history
    Query->>Query: Refresh scoped orders, inventory and analytics
  else Conflict
    API-->>Query: 409 and request ID
    Query->>Query: Refresh order and availability
  end
  Query-->>Page: Localized result
```

TanStack Query owns server data. React Hook Form and Zod own input. Search, filters and pagination belong in the URL. Temporary dialogs stay in React. Zustand holds UI preferences and any existing local cart. Clear scoped queries, selections and carts when identity changes. Split heavy chart routes after measuring production output.

See [boundaries](BOUNDARIES.md), [UI guidance](ui-context.md) and [contract migration](API_SPEC.md).

## Order workspace ownership

The manual orders page composes the queue, draft editor and detail panel. The useManualOrders hook scopes server reads by shop and role. The useOrderAction hook guards repeat submissions and refreshes the shop cache. The useOrderBuyer hook ignores stale lookups and keeps profiles that share a phone separate.

Keep dates and queue filters in the URL. Keep buyer searches in memory because they can contain phone numbers. Use the shared Yangon calendar helpers in orders, reports, inventory and admin. The backend owns prices, final totals, inventory and payment decisions.

Use the [API workflow](API_SPEC.md) for generated contracts. For rollback, restore compatible frontend and backend revisions together. If old database objects are needed, follow the backend recovery guide before enabling an older client.
