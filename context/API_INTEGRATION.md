# API Integration

## Separate Repository Contract Workflow

The backend will own the shared specification. The current snapshots diverge. Follow the [compatibility plan](API_SPEC.md) before importing a backend release. Generate TypeScript from the reviewed local snapshot with the following command.

```sh
pnpm api:generate
```

This runs:

```sh
openapi-typescript contracts/openapi.json -o src/shared/api/generated/schema.ts
```

## Rules

- Never edit `src/shared/api/generated/schema.ts` manually.
- Commit both `contracts/openapi.json` and `src/shared/api/generated/schema.ts` together when updating API contracts.
- CI checks `pnpm api:generate` followed by `git diff --exit-code` to guarantee generated types match the committed OpenAPI snapshot.
- Never import backend source code into the frontend.

## Client & Query Patterns

- All HTTP calls go through `apiClient` in `src/shared/api/client.ts` (cookie credentials, `VITE_API_BASE_URL`, CSRF header propagation, `Idempotency-Key` support, normalized `ApiError`).
- Feature modules define `*.api.ts` and `*.keys.ts`, wrapped by TanStack Query hooks in `hooks/`.
- Tenant-scoped query keys must always include `businessId` (`['businesses', businessId, ...]`), and switching businesses or logging out must clear cached tenant queries (`clearTenantQueries` / `clearSessionQueries`) and the POS cart.

The live products/customers directory and orders feature use the backend's business-scoped APIs. Customer search and CSV export use the shared client; CSV responses use its explicit text/blob response mode. Catalog, warehouse and inventory API helpers include tenant-scoped query keys and idempotency headers for writes. The `demo` workspace deliberately retains its in-memory inventory and order fixtures. Do not treat demo data or unverified provider status as live business results.
