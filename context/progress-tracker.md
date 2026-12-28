# Ordexa progress

## Telegram shop links and order totals — 28 December 2026

Aligned the Telegram configuration schema and connection-check response with the sibling backend's published OpenAPI contract and `context/TELEGRAM_INTAKE.md`. Regenerated the frontend types. Generate Shop Link fetches the active shop's backend-provided `deepLink`, validates its bot host and shop binding, and offers open/copy actions. The integration card reports account pairing and transport health, including pending updates and all published failure states. Removed raw environment snippets and polling setup instructions. Members can access connection checks; only owners see enable/disable controls. Shop changes reset transient link, pairing and health results. Demo isolation is preserved.

The inbox retains backend-recorded Confirmed/Pending review orders and parsed customer, phone and item snapshots, now including the authoritative whole-MMK total. Loading and failed order reads no longer appear as an empty order list. Draft review remains secondary; the frontend does not reconstruct confirmed orders from raw messages or calculate their totals.

The existing API base configuration is retained: `/api/v1` proxies to `http://localhost:3000` in Vite; a separate origin can use `VITE_API_BASE_URL=http://localhost:3000/api/v1` (with backend CORS configured). No environment files or credentials were changed.

Verification: `npm run typecheck`, `npm run build`, and `npm run lint` passed. The full Vitest run passed 130 tests with one previously recorded lazy Sales Overview navigation timeout. The affected navigation test plus Telegram, inbox and role-navigation tests then passed together with one worker: 37 tests. Tests cover generated/copyable links, missing and unsafe links, business switching without parent remounting, new health states, member controls, demo isolation, retries, bilingual status/detail rendering and totals. The build retains the 770.51 kB main-chunk warning. The local backend on port 3000 was unreachable; authenticated live delivery and browser viewport verification remain unverified.

## Phase 1 — 12 December 2026

Reviewed frontend 06cd157 and backend 73de775. Updated the audit, architecture, scope, API compatibility, development, release and task guidance in context. The [audit](AUDIT.md) records commands, counts, dependency findings and limits. [Tasks](TASKS.md) identifies implementation gates.

The public bilingual preview and shell are reusable. The backend serves a greeting. Production login, shop operations, marketing and Telegram journeys remain pending. The earlier 15-day SaaS roadmap is superseded.

## Decisions

- Confirm the plan before phase 2. Assume one shop, preserved business scope, same-origin cookie JWT and CSRF protection. Resolve self-registration versus owner onboarding and staff permissions.
- Locate Strivo source if available. Confirm the desired dashboard metrics and sales recognition date before chart work.
- Coordinate backend database inventory, provider selection, Monid coverage, data retention, usage limits and staging access. No credentials belong in this repository.
- Confirm remote rename timing, branch protection and release ownership. The proposed production Compose owner is the backend.

## Structure update

Moved application configuration into src/app/config, renamed the entry component to App.tsx and moved i18next setup to src/i18n/index.ts. Translation resources stay in src/locales. The business-profile and sales-assistant directories replace the business and telegram paths. ESLint discovers feature folders. Nginx now uses nginx/default.conf.

Lint, formatting, TypeScript production build, eight Vitest tests, the Chrome smoke test and Compose configuration validation passed. The large-bundle warning persists. Production Docker execution remains unverified.

## Boundary checks and preorder scope

The architecture test now runs with the frontend suite. Nine tests, typecheck, lint and formatting passed. The [preorder process](BUSINESS_RULES.md#customer-preorders) assumes out-of-stock requests with manual owner conversion. Live submission requires verified identity, server persistence and the Orders contract. Future-dated in-stock requests remain a product decision.

## Dashboard navigation

Moved workspace controls into the sidebar and mobile drawer. All 10 tests, TypeScript and layout lint passed. Chrome verified hover expansion without content movement and mobile language switching. Touch-only tablet behavior remains unverified.

Removed the sidebar logo, shop and currency row, and desktop toggle. All 10 tests, TypeScript and layout lint passed. Chrome verified desktop hover, a mobile drawer language change and an expanded sidebar with tablet touch emulation. Physical tablet testing remains open.

Restored the Ordexa sidebar logo while keeping the shop row and desktop toggle hidden. All 10 tests passed, including the updated logo assertion.

## Phase 5 — Marketing Analyst demo, 14 December 2026

The existing Analyst destination loads `src/features/marketing-analyst` at `/app/demo/ai-marketing-analyst`. The light workspace keeps the sidebar and the existing demo guard. The form, sample report and five report sections use English and Myanmar resources. The overview prioritizes three actions and opens the supporting videos in a keyboard-accessible drawer. Statistics and explanations expand on demand.

Only explicit saves write to demo local storage, under a business-specific key. Saved references are independent snapshots and survive report deletion. Unsaved results are temporary. Metrics, creators, comments and advice are fictional examples for the chosen category. The objective changes their ordering. Owner links and notes stay outside the sample and are never fetched. No provider integration runs in the browser.

The sibling backend OpenAPI file still exposes only the starter root. When routes exist, use a validated AnalysisService adapter for POST /api/v1/marketing-analyst/research, GET research/{id}, GET reports and GET or DELETE reports/{id} under the same base. Confirm save, rename and bookmark operations before enabling live mode. Resolve business access on the server and supply authorized category and product defaults through the workspace. PlannerReport is the exported handoff type.

TypeScript, ESLint, 21 Vitest tests, production build and schema regeneration with a clean generated diff passed. Installed Google Chrome passed all six Playwright scenarios against localhost:5173 with isolated browser storage. Coverage included English desktop at 1280 and 1366 px, Myanmar at 375 and 820 px, mobile navigation, keyboard focus, filtering, report persistence and sample isolation. Direct visits to `?view=new` show a focused category picker. The temporary `?view=result` view resets on reload. Both languages passed category changes and fresh starts. The smoke test now checks the current stock demo heading. The existing main bundle warning remains. Live TikTok retrieval, real shop defaults, private workspace access and physical devices are unverified.

## Analyst usability and typography — 14 December 2026

The home screen opens sample clips without leaving the form. The new analysis form retains product text during category changes and reveals invalid optional links. The report shows one action and its evidence at a time. Select another title to change the advice and videos. Expand the product metadata for dates and limitations. Customer details remain available under Customers. The video drawer keeps its heading and close control visible while scrolling. Clearing filters preserves the chosen sort.

Roboto and Noto Sans Myanmar variable fonts ship with the app. Dashboard controls use the neutral theme. Chrome tested the landing, login, registration, missing page, dashboard and new analysis routes in English and Myanmar at 375 and 1280 px. Checks cover loaded fonts, chosen text weights, contrast on representative controls and viewport width. The Myanmar fashion example also passed switching between sizing, price and stock, inspecting the matching video and returning keyboard focus.

TypeScript, lint, formatting, 21 Vitest tests, 11 Playwright tests in installed Google Chrome and the production build passed. The main JavaScript chunk remains above the Vite warning threshold. Font installation reported the existing openapi-typescript peer range for TypeScript 5 with TypeScript 6 installed. Physical phone testing and live research remain outstanding.

## Marketing Planner local workflow — 14 December 2026

Connected the Planner dashboard to local mock plans scoped by business ID. Summary cards filter saved and draft plans or open the Content Calendar. The create form validates goal, mock product, platform and duration. Deterministic sample generation opens an editable review. Saving persists a draft without scheduling its content; schedule confirmation changes the plan and content statuses. The week and month calendar shows confirmed content and supports viewing, editing, rescheduling and marking posts as posted. English and Myanmar resources are registered. No backend or AI API is called.

The full Vitest suite (25 tests), lint, typecheck, formatting and production build passed. Build still reports the existing unresolved Fontsource path and main-bundle size warnings. Manual browser review at mobile and desktop sizes remains outstanding.

## Marketing Planner editing controls — 14 December 2026

Added confirmation before deleting a plan or clearing business-scoped demo data. Saved plans can remove individual content items. Regenerate Plan creates a different mock strategy and content; Regenerate Content keeps the strategy and replaces content. Both regeneration actions preserve the current content count, so removed items do not return. Persisted plan edits flow through to the calendar, which contains confirmed scheduled content only. Older localStorage plans default their generation counter to zero.

The focused Planner suite (8 tests), full Vitest suite (29 tests), lint, typecheck, formatting, production build and `git diff --check` passed. Build continues to report unresolved Fontsource asset paths and the existing large main bundle. Manual browser review remains outstanding.

## Marketing Planner content detail layout — 14 December 2026

Reworked generated content details into compact, responsive two-column sections with a single-column mobile layout. Post copy is readable by default; each post has its own Edit and Save controls for the idea, caption, tags, guidance and posting date/time. Mock posts now include localized reasons, creation steps, shot structures, practical tips and calls to action tailored to the post idea. Loading older localStorage plans fills missing guidance from their existing content idea while retaining IDs, statuses, captions and dates.

The focused Planner suite (10 tests), full Vitest suite (31 tests), lint, typecheck, formatting, production build and `git diff --check` passed. Build continues to report unresolved Fontsource asset paths and the large main bundle. Manual browser review remains outstanding.

## Marketing Planner shared UI alignment — 14 December 2026

Added optional description rendering to the shared PageHeader while preserving its existing no-description layout. Planner selects now use the shared Radix Select with React Hook Form controllers; editable text/date inputs use the shared Input where appropriate. Reused Yangon-aware date formatting for calendar labels, calendar item times and editor posting times. Consolidated Planner copy fields in a feature-local text field component; textareas remain native because the shared Textarea file is empty.

The Marketing Planner suite (11 tests), typecheck, boundary test, lint, formatting and `git diff --check` passed. Manual browser review remains outstanding.

## Marketing Planner plan header layout — 14 December 2026

Kept the shared page title typography and made the plan editor header wider at desktop sizes. Its title stays on one line at extra-large widths, and the back, edit, delete and calendar actions keep their labels on one line and share a row when there is enough room. Optional PageHeader styling hooks default to the existing layout, so other pages are unaffected.

Typecheck, the Marketing Planner suite (11 tests), the boundary test and `git diff --check` passed. Visual review in a browser remains outstanding.
## Analyst design review — 14 December 2026

Audited the demo at 05d1867. Preserve Home or focused New Analysis → category, products and objective → optional inputs → simulated polling → result or retry. Keep sample access, all five report sections, keyboard drawer return, video filtering and sorting, independent bookmarks, report save, rename and confirmed deletion. The demo stores reports per business on this device. Supplied links are separate from evidence.

The main finding is absent when recommendations exist. Report dates and source are collapsed, mobile sections scroll out of sight, format metrics appear twice and competitor numbers precede advice. Home repeats the latest report, the example covers the input and compact video actions hide their names. The loading skeleton suggests content unrelated to the current step.

Use the existing light surfaces, Roboto and Noto Sans Myanmar roles. Keep the form left aligned beside one sample or latest report. Lead the overview with the finding and three choices, then show the selected filming idea and matching clips. Put comparison details after practical guidance. Verify both languages, small screens, failure recovery, persistence and focus in Chrome.

## Minimal Analyst workspace — 14 December 2026

On `feat/marketing-analysis`, Home shows the quick form beside a sample or up to three recent reports. Product suggestions no longer cover the input. The focused route, defaults, optional source validation and simulated stages remain available. History groups rename and confirmed deletion under report actions. Bookmarks remain independent.

The overview shows up to three distinct discoveries in recommendation order, excluding hypotheses. The first three actions are visible, with one filming example and its evidence in focus. Format comparisons rank the supplied average engagement values within the sample. Customer questions sit beside suggested responses. Competitor statistics expand on request. Report sections, sorting and filters survive saving. Demo illustrations open analysis and only validated original URLs enable watch and copy. The service, schemas, hooks, storage keys and routes are unchanged.

The four sidebar group headings requested by the owner use weight 200. Management remains 600 and body text remains 400. Both bundled WOFF2 variable fonts have a 100–900 weight axis with default 400. Chrome verified loaded fonts, weight and contrast. Visual review caught wrapping in the Myanmar header at 375 and 768 px. The revised header keeps the title together at both widths.

Passed lint, format check, TypeScript, 22 Vitest tests, schema regeneration with no generated diff and production build. Installed Chrome passed all 12 Playwright scenarios against localhost:5173 using a temporary channel configuration. English and Myanmar checks covered 375–1440 px and reduced desktop viewports. Added checks for extra actions without evidence, hidden competitor metrics, drawer return, history actions and rapid filter then sort followed by section changes, save and reload.

The existing main chunk warning remains (650.94 kB minified). The demo uses simulated research. Physical devices, live retrieval and authenticated business profile integration remain unverified.

## Analyst presentation reset — review of 9000213

The six large category tiles and parallel sample panel compete with the product field. On a phone the owner has to move past three recommendation selectors before seeing how to film anything. Selecting another title replaces the evidence and prevents comparison. Library rows show save controls below each small poster. Drawer advice is squeezed beside the poster. The tablet layout spreads related text across the viewport.

Keep demo isolation, the focused category-first route, shop defaults, optional validation, real polling stages, recovery, URL sections and filters, independent bookmarks, source handling, history actions and keyboard dismissal. Use a single reading column and retain the existing neutral theme and font roles.

```text
Home                             Report
Title   History   Saved          Product        New   Save
Question and explanation         Date, source, scope
Category / Product               Five section links
Objective                        Three short findings
Optional settings                1. Action
Analyze                             Why and filming example
Sample or recent reports            Linked clips and bookmarks
Saved inspiration                2. Action …
```

On phones stack the fields and let each action flow into its own clips. Use a wider poster grid only for browsing. Check that a first-time owner can begin without visiting a second page and can read all three actions without switching panels.

## Analyst cards and typography — 14 December 2026

The final design supersedes the preset report in the wireframe above. Home renders a single quick analysis card with recent reports and saved inspiration only when available. The former `?view=sample` path falls through to Home. Existing saves remain available. A new visit has no implicit category unless the shop supplies one. Demo jobs and their source labels remain unchanged.

The overview keeps three actions visible, each with a reason, filming example, related clips and direct bookmarks in the same card. Additional actions expand. Content, customer and competitor cards share the existing surface, border and radius tokens. The library uses portrait posters. The drawer puts advice below the preview. Analyst headings use weight 700 and introductory copy and recommendation reasons use 300. Body text remains 400 and form labels 600. No global changes were necessary.

Compared Chrome screenshots at 375 and 1280 px across 15 states before and after the redesign. Refined the title and filters at 320 px and moved New Analysis beside the library heading. A separate Chrome run checked the complete journey at 320, 375, 390, 430, 768, 1024, 1280 and 1440 px without horizontal overflow. English and Myanmar Playwright checks verify rendered weights and generate a report through the form. Browser coverage includes saving directly from a recommendation, preserving the draft on drawer close and copying a supplied URL with a stub clipboard.

All 13 Playwright scenarios passed in installed Chrome using a temporary channel configuration. Lint, formatting, TypeScript, 22 Vitest tests, schema regeneration with no diff and production build passed. Vite still warns about the main chunk (651.16 kB minified). Live retrieval, physical phones and real system clipboard permissions were not tested.

## Product entry and focus selection — 14 December 2026

Removed suggested products and example placeholders. Owners can type directly or open their own catalog when multiple products are available. The existing single-product shop default remains. Category and product name now have equal dimensions side by side and stack at full width on phones. Four visible choices replace the objective dropdown. All topics remains the default. Management now matches the four other sidebar headings at weight 200.

Installed Chrome passed all 15 scenarios. English and Myanmar checks measured equal field widths and heights at 320, 375, 768 and 1280 px, checked keyboard selection, preserved input after category changes and verified the selected objective in the resulting report. Lint, formatting, TypeScript, 22 Vitest tests, schema generation with no diff and production build passed. The existing Vite main chunk size warning remains.

## Dashboard audit · 14 December 2026

The dashboard shares a heading and empty dashed box with unfinished modules. The demo needs a daily summary, outstanding work and recent activity. Preserve the workspace navigation, language switch and tenant guard. Use explicitly labeled sample data and keep operational rows read-only until the order and inventory destinations support actions. Defer sales charts pending confirmed recognition rules.

## Dashboard demo · 14 December 2026

On `feat/dashboard`, the workspace layout now renders `src/features/dashboard` at `/app/demo/dashboard`. English and Myanmar resources are registered through i18n. A labeled fixture supplies whole-MMK summaries for today, the last seven days and this month. The URL selects the summary period. Pending tasks, stock and the latest five orders always show the current snapshot. Shared navigation and Analyst behavior are unchanged.

Lint, formatting, typecheck, 24 Vitest tests and the production build passed using the project scripts through npm because pnpm was unavailable. The main chunk still exceeds 500 kB. Playwright ran against local Vite and installed Chrome. All 19 browser tests passed, followed by all five dashboard tests after adding mobile menu focus coverage. Checked both languages at 375, 768, 1280 and 1440 px, keyboard selection, URL history, failed module recovery and demo isolation. The browser lacked full Myanmar date support, so the dashboard falls back to a numeric Yangon date with Myanmar digits.

The local auth proxy could not connect to /api/v1/auth/me during the browser run. Live auth, sales totals and operational workflows remain unverified. Confirm the server contract and sales recognition rules before replacing fixtures.

## Dashboard top bar and cards · 14 December 2026

Removed the dashboard sample badge and runtime fixture. The existing workspace URL and business guard remain. The top bar groups navigation, date and period controls. White cards separate summaries, tasks, stock and orders. Missing values display a dash with a localized accessible label. Only tests supply example records. The API contract still lacks a dashboard endpoint.

Checked the production bundle for sample records. Lint, formatting, TypeScript, build, 25 unit tests and five Chrome dashboard and smoke tests passed. The existing bundle size warning and unavailable local auth API remain.

## Shared workspace header · 14 December 2026

Dashboard and AI Marketing Analyst now use the shared PageHeader for the title, menu and controls. Removed the Analyst mobile positioning overrides. Both retain their own actions and the Analyst retains its simulated source disclosure. Chrome compared the bar, heading and menu geometry at 320, 375, 768 and 1280 px in English and Myanmar. All 21 Playwright tests and 25 unit tests passed, along with lint, formatting, TypeScript and build. The existing chunk size warning and unavailable local auth service remain.

## Shared workspace cards

Dashboard and AI Marketing Analyst use WorkspaceCard for consistent borders, corner radius, responsive padding and optional footer dividers. The Analyst retains its expandable help and video evidence. Lint, TypeScript, formatting, the production build, 25 unit tests and 16 Dashboard and Analyst browser tests passed. The existing build size warning remains.

## Performance Analytics

The Marketing route now renders a bilingual overview for shop-owned TikTok videos using PageHeader, WorkspaceCard, Select, Dialog and shared feedback components. URL parameters retain period, metric and sort. The chart loads only for daily measurements. The page accepts business-scoped data and shows a disconnected state until an authorized account and performance API are available. The current contract lacks these endpoints. Only browser tests supply sample performance records.

Lint, formatting, typecheck, 25 unit tests, the production build and 19 Chrome tests across Performance Analytics, Dashboard, Analyst and the landing flow passed. Verified English and Myanmar at 320, 375, 768, 1024, 1280 and 1440 px, missing values, chart selection, sorting, expansion, drawer focus, loading, empty and retry states. The main bundle size warning persists. The local auth proxy was unavailable during the cross-business check.

## Orders workspace — 14 December 2026

On `feat/orders-shared-ui`, Orders uses the workspace header, a shared StatCard built on WorkspaceCard, responsive order cards and a desktop table. Search and date selection stay visible on phones. Secondary filters collapse and CSV and Excel downloads share one selector. Dialogs use localized close labels. The existing demo data, URL filters, mutation handlers and business keys remain in place.

Verified with npm scripts for lint, format:check, typecheck, test:ci (31 passed) and build. Chrome passed eight Orders and Dashboard tests with a local Vite configuration, including Myanmar and English checks at 360, 768, 1280 and 1440 pixels for Orders. The build warned about chunk size. The local auth proxy was unavailable during the non-demo route check. Live backend operations remain unverified.

## Super Admin demo — 15 December 2026

Branch `feat/admin-demo` adds a public, bilingual frontend demo at `/admin/demo`. It provides 30 fictional businesses, 50 users, three administrators, simulated AI usage, limits, settings and local activity history. The demo is isolated from tenant storage. No server permissions, real usage enforcement or backend changes are included.

TypeScript, ESLint, Prettier, 50 Vitest tests and the production build passed. Vite reported a main chunk over 500 kB. Chrome passed all six admin scenarios after narrowing an API mock to avoid intercepting Vite modules. Myanmar navigation and page overflow checks ran at 375, 390, 720, 768, 1024 and 1440 CSS pixels. The 720 by 450 viewport checks reflow only.

The wider Chrome run passed 36 of 39 tests before the mock correction. Both remaining business profile workflows also failed on a separate checkout of main. The final dashboard check expects the saved shop name in the main region in English and Myanmar. This remains open.

## Admin, profile and employee API wiring · 16 December 2026

Kept `/admin/demo` on its local fictional dataset and added a protected `/admin` surface backed by the Super Admin API. Connected business-profile reads/updates and owner-scoped employee listing, role and access updates to business APIs; the demo employee placeholder remains unchanged. Live AI views show bounded job request/failure counts and enforced per-business monthly request limits, while token/cost and feature-specific budgets remain unavailable. Added tenant-scoped employee queries, loading/retry feedback, owner edit gating for profiles, bilingual copy and focused API tests.

Frontend `npm run build`, targeted ESLint/Prettier, 15 focused admin/profile/employee/workspace tests, and the full 69-test Vitest suite passed. Vite still warns about the existing large main/performance-chart chunks and a products dynamic import. The shared OpenAPI snapshot has not yet been reconciled with these routes. No live Clerk/Supabase verification was performed.

## Authenticated AI, Telegram and performance boundaries · 16 December 2026

Live workspaces no longer render local Analyst or Planner research. Planner reads saved drafts from its authenticated business-scoped API and explains that generation/editing is unavailable. Performance Analytics queries the authenticated endpoint by business and period, validates the response, displays evidence, and distinguishes unavailable or unverified imported data. Telegram configuration is shown without credentials; webhook receipts are explicitly not processed. Demo pages and fixtures remain isolated and available under the exact `demo` business ID.

Focused feature tests passed (18), as did ESLint. The backend route and migration foundation are implemented but have not been applied to a database; no provider data or live connection was verified. The current backend returns explicit unavailable performance data until a snapshot is imported.

The complete frontend suite passed (68 tests), as did ESLint and Prettier checks. Typecheck and production build passed earlier in this run; the latest typecheck/build after concurrent workspace edits now fail in unrelated Admin files (`admin/hooks/use-admin.ts` `usageFeatures` typing and an unused `live` in `admin/pages/directory.tsx`). The successful build warned about the large main/performance-chart chunks and a products dynamic import. The workspace has no `pnpm` executable, so validation used installed package-local scripts through `npm`. Real authenticated browser/API tests, physical devices, Telegram delivery and provider data verification remain outstanding.

## 2026-12-22 — Full-stack verification

Frontend lint, formatting, type checking, build, 71 Vitest cases and 39 Playwright tests passed in Chrome. The standalone browser suite logged refused auth/me requests during unauthenticated fallback navigation without a backend. Vite still warns about large bundles.

The separate connected Chrome run used a local PostgreSQL database and Nest API with fixture identities. It verified owner onboarding, product and customer persistence after reload, authenticated workspace reads, dashboard widths from 375 to 1440 px and Super Admin business navigation. Fixed organization matching and duplicate API prefixes. See TESTING.md for reproduction.

Clerk development sign-in, real MFA and hosted Supabase are unverified. Clerk MCP required authentication and Supabase MCP could not reconnect during OAuth discovery. No hosted database changes were made. Live AI generation and Telegram checkout remain unavailable.

## 2026-12-22 — Authenticated shop workflows

Passed 75 frontend tests, 18 targeted Chrome regressions, typecheck, lint, formatting and build. A separate connected Chrome run with test identities and local PostgreSQL created a product and customer, ordered two units at 25,000 MMK with zero delivery fee, confirmed, packed and delivered the order, verified 8 units remaining and a 50,000 MMK sales increase. It also checked staff checkout without history access, read-only stock, restricted navigation and administrator access.

The optional development browser test writes an order and requires an isolated test shop with no concurrent sales. ORDEXA_STAFF_STATE can point to a separate Clerk storage state for staff in that same business. Keep all storage state files outside Git. Hosted authentication, real MFA and Supabase persistence remain unverified.

## 2026-12-23 — Clerk development and local PostgreSQL

Chrome used real Clerk development sessions with local Nest and PostgreSQL. All 36 access checks passed across anonymous requests, owner, manager, staff, another shop owner and a platform administrator. In a separate test the admin endpoint returned 403 before TOTP verification and 200 afterward. The admin table loaded. These checks used test sign-in tickets and do not cover public registration or account recovery.

The owner and staff workflow passed, including checkout, persistence after reload and dashboard widths from 375 to 1440 px. SQL confirmed a delivered 50,000 MMK order and eight units remaining. The frontend passed 75 tests, typecheck, lint, formatting and production build with a chunk size warning.

Supabase MCP recovered after project wake-up. It returned zero public tables and no migrations. Hosted schema deployment, runtime grants and the browser-to-hosted-database check remain pending.

## 2026-12-23 — Hosted checkout and permissions

The same-origin Vite proxy and local Nest API used real development Clerk sessions and hosted Supabase PostgreSQL. All 36 route checks passed. The full owner, staff and admin Chrome run passed, including persistence after reload, delivery, stock, sales, restricted navigation, the admin business table and dashboard widths 375, 390, 768, 1024 and 1440 px. Supabase MCP matched the emitted SKU to the customer and delivered order. A separate admin sign-in required and completed TOTP. The first run left a test product when the original five-second assertion expired. The test now waits for the corresponding API read before checking rendered rows.

Passed 75 frontend tests, lint, formatting, typecheck and production build. The build still warns about large chunks. Browser sessions used Clerk development tickets, so public registration and recovery remain outside this check.

## 2026-12-23 — Core release rehearsal

Fixed the blank Clerk organization task on first registration. Chrome verified development registration and test email verification, password recovery, sign-in, organization creation, dashboard access, and rejection of the old session after logout. These used Clerk test mode and browser SDK calls. Real mail delivery remains untested. Added Myanmar translations for the entry forms. Clerk defaults still apply to other provider prompts.

Hosted checks passed all 36 role responses, admin TOTP, organization switching, staff promotion and demotion, suspension and restoration, profile save and read, customer export, variant creation, adjustments, order replay and cancellation. Test records remain in the development shops. Administrative grant and last-admin protection tests ran on isolated local data.

Passed 76 unit tests, 29 selected Chrome regressions with Clerk configured and the same 29 with Clerk disabled, lint, formatting, typecheck, build, Compose validation and Docker build. The initial entry chunk decreased from 880.08 to 810.89 kB and still exceeds the Vite warning threshold. Docker flagged the public Clerk build argument by name. The secret stays in Nest. Regenerated commerce and admin request contracts. JSON response types for the added operations remain broad.

No production deployment. Production TLS, release secrets, hosted recovery, alert delivery and rollback remain release checks.

## Light theme and Myanmar-first interface — 23 December 2026

The app declares light mode at startup and uses white document surfaces. Obsolete persisted landing-theme state is ignored. Myanmar Unicode is the first-visit language, with saved English selection supported. The landing headline, dashboard order labels, shared feedback, dialog close labels and manual-order placeholders use bilingual copy.

Lint, formatting, typecheck, all 76 Vitest tests and the production build passed. Chrome passed six smoke and contrast scenarios with Clerk disabled, covering both languages, system dark mode, a legacy dark preference, language persistence and responsive widths from 320 to 1440 px. The final copy also passed both smoke scenarios, including the 375 px dashboard. With the configured Clerk development instance, the responsive suite could not find the sign-in heading; the external sign-in widget and hosted deployment need separate verification. The existing large-bundle warning remains.

## Odexa Seller Ops landing — 24 December 2026

Rewrote the public landing page in English and Myanmar around seller-operated Telegram intake of already-confirmed external chat orders. Replaced the feature carousel with three workflow mockups, removed obsolete plan marketing, updated the stock illustration to deduct only on save, and applied monochrome styling. Recreated the provided monogram as an accessible inline SVG with fixed dimensions, reduced-motion support and hover interaction; updated the favicon and page metadata. Existing routes and business isolation remain unchanged. See [landing journey](landing-page-journey.md).

Verification: frozen-lockfile dependency restore (the initial install lacked Clerk); TypeScript and production build passed; ESLint passed; schema regeneration produced no contract diff. Three Chrome smoke tests passed, covering English/Myanmar at 375/1280 px, navigation, delivery statuses, absence of obsolete copy, overflow, fixed logo dimensions and reduced motion. Reviewed desktop English and mobile Myanmar screenshots; fixed CTA heading contrast and aligned desktop workflow cards.

The default parallel Vitest run passed 73/76 tests with three timing failures. Rerunning with two workers passed 75/76, including landing and dashboard coverage; the remaining marketing-planner file passed all 11 tests in isolation with one worker. The final full run with one worker passed all 76 tests across 22 files. Repository-wide format checking reports 462 pre-existing files; all changed source files pass targeted formatting checks and git diff --check passes. Vite still warns about the large main bundle. No live Telegram/backend integration or physical-device testing was performed in this landing-only slice.

## Homepage evergreen accents - 24 December 2026

Added owner-requested muted green primary/confirmation buttons, selected states and a deep-green closing CTA. Added subtle decorative snowfall lasting 4.5 seconds with reduced-motion support. Chrome verified green action colors, confirmation status, mobile overflow and reduced-motion/normal animation timing. Reviewed desktop and mobile screenshots; three existing browser smoke tests, targeted ESLint and the TypeScript production build passed. Existing bundle-size warning remains.

## Brighter homepage accents - 24 December 2026

Replaced muted evergreen with bright emerald (#34d399), a #10b981 hover state and dark #062b20 button labels at the owner's request. Darker green text remains on white/pale surfaces for readability. Checked all primary actions in Chrome, mobile overflow at 375 px, and button contrast (7.95:1). TypeScript production build and targeted formatting pass; existing bundle warning remains.

## Social-order mascot animation - 24 December 2026

Reused the old homepage Telegram mascot with emerald colors, social platform SVG icons, incoming-message animation, seller copy/paste labeling and a compact confirmed dashboard result. The hero supports English/Myanmar and a keyboard-accessible replay button; reduced motion disables mascot and message movement. Existing routes and backend behavior are unchanged. Reviewed desktop English and mobile Myanmar screenshots; Chrome checked overflow at 375/800/1024/1280 px, replay focus and motion settings. Three expanded smoke tests, TypeScript, production build, ESLint and targeted formatting passed. Existing bundle warning remains.

## Reference button styling - 24 December 2026

Applied the owner's blue/orange/green/violet button reference in landing CSS and existing page/demo components. Checked desktop/mobile screenshots, all three smoke tests, two stock-demo unit tests, targeted ESLint/formatting and the TypeScript production build. Chrome verified the demo switches to green for confirmation and still saves the illustrative stock count correctly. Text contrast is at least 4.56:1 at the lightest gradient stop (orange 7.11:1). Existing bundle warning remains.

## Blue, black and white Telegram mascot - 24 December 2026

Changed the bot to a Telegram-blue body/antenna, white head and hand, and black outlines/face at the owner's request. Its label icon is blue and its shadow neutral. The scene and animation behavior are unchanged. Reviewed a Chrome mascot screenshot; targeted lint/formatting and the TypeScript production build pass. Existing bundle warning remains.

## Frontend CI repair — 25 December 2026

Based on cd6827a. Repaired directory actions, sales date typing and demo order isolation. Local npm scripts on Node 26 passed lint, formatting, type checking, 86 tests, API regeneration without drift and production build. Vite flagged the main bundle size. Docker was unavailable and hosted Node 22 CI remains unverified.

## Light appearance on macOS - 25 December 2026

The document and root stylesheet request only light. Tailwind scans app sources and index.html so documentation examples no longer generate dark variants. The production CSS contained no prefers-color-scheme rule. The build, 86 unit tests and three Chrome smoke tests passed. Native macOS WebKit reported a dark device preference, light-only rendering, a white body and Myanmar on the homepage, login shell, demo dashboard and admin demo. The Safari profile, embedded authentication form and updated Vercel deployment remain unverified.

## Language settings - 25 December 2026

First visits use Myanmar. Workspace Settings (including staff) and admin Settings share the existing browser preference. English persists across reloads on the same origin. Production build, 87 unit tests and four local Chrome smoke tests passed. Hosted settings remain unverified.

## Products and Inventory interface — 26 December 2026

The desktop table and mobile cards share SKU search, category filters, stock counts, MMK prices and product details. Owners and managers can create products, add categories and locations, edit product and variant fields separately, and preview an adjustment before saving. Recent movements load on demand. Staff have a read-only view. A retry of the same pending form submission reuses the command key within the mounted workspace.

The isolated demo supports multiple variants in one save and optional location alerts. Changes reset on reload. Live writes use one variant per request and store custom options as a display label. A batch transaction, editable structured options and independent alert thresholds still require API support. Live aggregate thresholds follow the server. Telegram remains deferred.

Local typecheck, lint, formatting, 93 Vitest tests and the production build passed. Vite flagged a 785.22 kB main chunk. Chrome passed 29 of 32 scenarios, including all four new catalog tests and both inventory layout tests. Screenshots cover English and Myanmar at widths 375, 768, 1280 and 1440. The three previously failing scenarios remain open. The Myanmar dashboard hint differs from the test. Barcode search for 100001 returns no match. The older duplicate SKU test stops at its free-text category selector, which is now a category dropdown. The new form test covers duplicate SKU recovery. No hosted Clerk, database write or manual order was exercised.

## Sales Overview and shared surfaces

[Signed-in desktop preview](sales-preview/sales-en1280.png) · [Myanmar phone preview](sales-preview/sales-my360.png)

Owners and managers can view shop reports, search by order number and open the matching order. The live report uses a single date range for all sections. Sales follow delivery dates and include fees. Completed refunds revise the original delivery and appear as cash returns on the refund date. Net cash includes verified digital receipts and settled COD less refunds paid. Daily values remain available in a table. The demo keeps its separate sample dataset.

CSV and Excel-compatible SpreadsheetML (.xml) download every matching transaction. Spreadsheet cells use text to preserve identifiers and exact MMK. Each export queries a new snapshot. Print uses a separate document with section headings. No payment proofs or customer contact details are included.

### Surface coverage

- Dashboard, Products and Inventory, Orders and Members use shared table styling. Orders retains its queue and detail view. Members stacks labeled rows on narrow screens. Sales uses one column definition for desktop and mobile transactions.
- Customers, Sales Assistant, Profile, Settings, Payments, Expenses, Reports and Subscription inherit common workspace styles. Placeholder routes remain placeholders. Shared card borders, control focus, headings and separators use the neutral palette. Admin and landing retain their own navigation and task layouts.
- Chrome checked all 13 demo routes at 360, 640, 768, 1280 and 1440 CSS pixels for page overflow in both languages. The 36 browser tests also cover Admin, landing and rendered contrast samples. Local signed-in fixture checks covered both languages at four widths, staff denial, an empty search, recovery from a 503, downloads and opening an order. Both downloaded files reconciled to 75,000 MMK for two deliveries. The 34 rows agreed apart from separately generated timestamps.
- Before rollout, test each dialog at actual 200% zoom, a physical print preview and Excel on the shop computer. The local width sweep checks page overflow only. Verify real Clerk sessions, revocation, slow connections, failed exports and a second shop against private staging with VITE_INVENTORY_PILOT and VITE_MANUAL_ORDERS enabled. Match the API switches in the backend release record. No hosted or production deployment was performed.

Local lint, formatting, type checks, API type regeneration, 99 unit tests and the production build passed. Vite reported a bundle above 500 kB. Hosted CI and deployment remain unverified.

## Hosted staging and customer management

[English desktop](customer-preview/customer-en1280.png) · [Myanmar phone](customer-preview/customer-my360.png)

- **Access.** The private manual orders pilot includes Customers for managers and owners. Staff use the order form to enter a complete phone number, choose a buyer or explicitly create a separate profile. Selecting a buyer loads that person’s saved addresses and at most three recent order summaries. Changing phone or buyer clears the previous selection. Home, Work and custom labels are supported. The first address is the default. A temporary delivery destination stays on the order.
- **Profile.** Managers and owners can search, add, edit and export profiles, review order history and open the original order. Net purchases use delivered orders including fees less completed delivery refunds. Net payments use verified transfers and courier collections less all refunds. An advance on another order cannot clear a customer debt. Unknown payment history is marked.
- **Corrections.** Compare the source and destination. Choose which details to keep, select the default address and record a reason. Review the affected order count and amounts before confirming. Individual order corrections use the same preview flow. A changed profile or order invalidates the preview. Reload both profiles to review again. Retired sources disappear from the directory. Corrections preserve original buyer details and shop totals.
- **Verification.** Both repositories included the pilot merge when the final checks ran. The web check also includes the API base URL alias. Type checks, formatting, lint, 99 unit tests, API type regeneration and production build passed. Local Chrome covered 36 demo tests and a separate signed-in fixture with owner and staff roles. The customer flow covered a shared number, default and temporary addresses, clearing a stale selection, moving a 50,000 MMK delivery, a merge, and English and Myanmar at 360, 640, 768, 1280 and 1440 CSS pixels. The test at 640 checks reflow. Actual browser zoom and native devices remain to be checked. The main bundle exceeds the Vite size warning threshold.
- **Staging.** The local Docker build used both pilot flags and a dummy publishable key. Never promote that image. Use the protected staging workflow with the test Clerk instance and same-origin API. Follow the backend customer pilot runbook. The ordinary demo stays independent. Hosted authentication, package publication, the private host, and production activation remain unverified.

The standard workspace Chrome fixture now uses the current product dialog and batch endpoint, checks the customer after reload and opens Sales Overview. Owner, staff and admin checks passed locally after integration with the API base URL alias. Performance and marketing plans remain covered by backend HTTP tests because the current sidebar has no corresponding pages. Nginx in the local staging image passed its config check, served the health endpoint and returned the customer SPA.

## Customer directory follow-up

The demo Customers route now opens the shared directory. Sample order links, edits, corrections, audit entries and CSV exports are local to the page session. Reload clears demo changes. Sample purchases count delivered orders only. The demo flags incomplete payment history because its order fixtures lack a collection ledger and refund amounts. Use the authenticated stack for payment reconciliation.

Opening a historical order and using Back restores the selected profile within the same shop and page session. A fresh load starts at the directory. The browser regression covers shared numbers, a default address change, order reassignment, original buyer details and reset without customer API traffic.

## Seven-day trial signup — 27 December 2026

Clerk signup and organization creation are available in production routes. New owner organizations receive a seven-day shop trial from the backend; the authenticated shell shows the end date and switches to an English/Myanmar renewal screen at expiry. The backend rejects business-scoped requests after expiry. Updated the frontend OpenAPI snapshot and generated client types. No tests or live Clerk/database verification were run. Production Clerk signup settings, local migration application and an actionable renewal contact are still pending.
## Private access and employee invitations — 27 December 2026

On main, production registration routes lead to sign-in, production Clerk signup routing is omitted, and unlinked accounts are directed to request a shop invitation. Public demo workspace routes remain blocked in production; test fixtures and development demos remain available. Trial messaging is removed from the signed-in UI, while server-side expiry remains enforced.

Owners can invite employees by email with Manager or Staff roles, review pending Clerk invitations, and revoke them. Accepted Clerk invitations provision memberships through the existing session sync. The invitation operations are tenant-scoped and audited, with duplicate pending emails rejected. Frontend and backend OpenAPI artifacts are synchronized.

The shared API client now aborts requests after 15 seconds by default, supports a per-request timeout and preserves caller cancellation. Timeout failures are returned as retryable 408 API errors.

Frontend lint, formatting, typecheck, 104 Vitest tests and production build passed. Backend lint, typecheck, 108 Vitest tests and Nest build passed. Vite reports a 783.64 kB main chunk. Real Clerk email delivery, acceptance, revoke behavior and provider-side public signup configuration remain unverified because only the Ordexa development Clerk instance is connected.

## Private shop access gate — 27 December 2026

Production frontend builds now send the registration route to sign-in, omit Clerk sign-up routing, and do not offer new organization creation to signed-in accounts without an organization. Unlinked accounts get bilingual instructions to ask the shop owner for an invitation. Public production demo workspace routes already redirected to sign-in. Removed the visible trial-end label and changed the expired-access screen to a neutral bilingual shop-access message; backend expiry enforcement remains active. The marketing landing page contains no live workspace preview button or interactive stock demo.

Targeted Prettier, ESLint, TypeScript, production build and whitespace checks passed. The build retains the existing 780.89 kB main-chunk warning. No automated tests or hosted provider checks were run. Clerk dashboard self-sign-up and organization creation settings still need to be disabled and checked in the private staging instance; this frontend change does not configure Clerk. The current backend still assigns seven-day trial dates to newly synchronized owner organizations.

## Production roadmap status — 27 December 2026

| Roadmap phase | Local implementation status | Remaining gate |
|---|---|---|
| 1 · Access and demo removal | Production demo routes and public signup entry points are gated; bilingual private-shop access guidance is present. | Verify Clerk provider signup and organization-creation settings in a private staging instance. |
| 2 · Shop setup and authorization | Owner employee invitations and a bilingual audited shop settings screen cover supported payment methods, delivery enablement/fee, default warehouse and order prefix. New manual orders use saved payment options and delivery fee. | Verify settings and invitation flows in staging with owner, manager and staff sessions. || 3 · API and real data | Business-scoped operational pages use API adapters; generated schema is synchronized; the shared client has a 15-second default timeout. Demo data remains confined to demo routes. | Verify every real workflow against hosted authenticated data, including expired sessions, retries and cross-shop cache isolation. |
| 4–6 · Operations, finance and reporting | Local product, inventory, customer, order, payment and sales-report workflows are implemented and have automated/local-stack coverage documented above. | Hosted end-to-end reconciliation and real shop acceptance remain pending. |
| 7 · UI and responsive behavior | Local Chrome viewport and bilingual checks are documented above. | Physical-device, 200% zoom and shop-computer print/Excel checks remain pending. |
| 8 · Security | Production route gates, scoped API use and local role/isolation checks are present. | Provider MFA/session policy, hosted security configuration and complete cross-tenant verification remain pending. |
| 9 · Hosted staging | Local Docker/staging image and protected workflow preparation exist. | No private hosted staging deployment or domain is verified in this checkout. |
| 10 · Production QA | Unit, build and local browser/database scenarios are documented above. | Hosted authenticated E2E, load targets and real business scenario sign-off remain pending. |
| 11 · Monitoring and recovery | Local backup/restore rehearsal is documented in the backend tracker. | External alerting, provider retention/PITR and production restoration rehearsal remain pending. |
| 12 · Production and pilot | No production deployment is recorded. | Requires production provider/hosting configuration, owner data setup, monitored release and the seven-day owner pilot. |


The shop settings implementation is on `main`; the backend validates selected payment methods, delivery enablement and tenant-owned warehouse IDs, and uses the configured prefix for new order numbers. Settings are persisted in the business profile record. Currency remains MMK and timezone Asia/Yangon; language remains per-user. Hosted verification is still open. The attempted Playwright suite could not start because an existing Vite process held the project lock, so no new browser E2E scenarios ran.

## 2026-12-27 — Local release checks

Route-loaded landing and onboarding pages now use `React.lazy` under route-level loading boundaries. The landing page is emitted as a 26.06 kB chunk. Final local checks passed: ESLint, Prettier, TypeScript, 106 Vitest tests, 37 Chrome browser regressions, production build, generated API type drift check, and `git diff --check`. The main JavaScript chunk remains 758.20 kB and exceeds Vite's 500 kB warning threshold. The browser check updated a stale demo-account expectation to the current Back to home menu. Frontend production dependency audit found no known vulnerabilities.

Hosted authenticated verification, actual-device and 200% zoom checks, print/Excel checks on the shop computer, and the staging/production release remain unverified. No production Clerk instance, hosted staging domain, or deployment credentials are configured in this checkout.

## 2026-12-27 — Vercel project configuration

Added `vercel.json` SPA deep-link fallback and documented separate staging/production Vercel projects, public API and Clerk build variables, and exact-origin coordination with Render. The config is local only; Vercel projects, stable domains, staging/production Clerk instances, hosted sign-in and release checks still need provider setup.

## Local Telegram orders and sales trends

Sellers pair from Orders after the owner enables Telegram in Sales Assistant. The web form suggests contact details and catalogue items from forwarded text. It flags ambiguous lines and price differences for review. The backend setup guide is context/TELEGRAM_INTAKE.md. The local test stack uses synthetic Telegram messages and test identities.

Sales Overview groups Yangon sales dates by day, Monday-based week or calendar month. The graph has a matching exact-value table. Shared surfaces use emerald actions, mint selections and readable neutral borders across the shop, admin and landing page. Local checks passed for 109 unit tests, 37 browser checks, signed-in PostgreSQL workflows, type checking, lint, formatting and build. Live bot delivery remains unverified.

## Local Telegram Bot and Sales Overview

Owners can open Telegram Bot to configure the local API, check the bot and pair their account. The existing sales-assistant URL is preserved. Orders handles draft review. The development token entered in the form expires when the API stops. Sales Overview supports line and bar views with daily, weekly and monthly grouping. The landing page, admin and seller workspace share green accents.

Local verification passed with 110 frontend tests, 37 Chrome checks and a PostgreSQL stack run covering owner pairing code generation and chart switching. Telegram responses were simulated. Live delivery remains unverified.

## Telegram Integration status - 27 December 2026

Added the Telegram Integration section to the existing `/businesses/<businessId>/sales-assistant` route. It shows backend configuration or connection-check status, the read-only business ID and webhook path, and up to ten recent pending Telegram drafts. The existing inbox API supplies drafts, not webhook receipts or order-sync history; the interface and source comment state that limitation. Loading, empty, error and retry states are localized in English and Myanmar. Removed the bot-token input and token argument from connection checks. Backend credentials remain outside browser forms and configuration. Existing enable/disable and pairing flows are retained, with demo API isolation and tenant-scoped query keys.

Verification: `npm.cmd run typecheck`, `npm.cmd run build`, and `npm.cmd run lint` passed. All 119 tests passed with `npm.cmd run test:ci -- --maxWorkers=2`, including eight Telegram tests. The unrestricted worker run had one timeout in the existing lazy Sales Overview navigation test; its seven-test file passed alone, and the complete suite passed with two workers. Vite still warns about the 768.11 kB main JavaScript chunk. Repository-wide `format:check` reports 477 files, including pre-existing source/skill formatting; only task files were formatted.

Chrome checks of the demo integration at 375 px and 1280 px in both languages found no horizontal overflow, credential inputs or page errors. Screenshots are local ignored test artifacts. The existing Vite server returned HTTP 200; anonymous `POST /api/v1/auth/sync` returned 401 directly on port 3000 and through Vite on port 5173. Clerk's sign-in form loaded in Chrome outside sandbox networking with no failed requests. No real credentials were submitted, so authenticated sign-in, owner API responses and Telegram delivery remain unverified. Only PostgreSQL was running in Docker during inspection; no frontend/API container was running. Deployment documentation now explains explicit Compose `.env.local` loading, build-time Clerk configuration and the required backend network alias. The user's exact sign-in error is still needed to diagnose the authenticated failure.

## 2026-12-27 - Telegram Orders alignment

Recorded Telegram orders now lead the expanded inbox with server status (Confirmed or Pending review), customer name, phone, item names and quantities, and a View order action. Incomplete drafts and pairing remain in a collapsed secondary section; draft previews reuse the existing parser and review still opens the prefilled form. The Orders list also shows source, phone and items. English and Myanmar labels are covered.

The frontend recognizes the existing workflow.source TELEGRAM marker because the backend's legacy source mapping only recognizes tg-draft command keys. No backend source, generated schema, endpoint or OrderIntakePort contract was changed by this work. Demo routing and business-scoped queries remain intact.

Verification: frontend typecheck, production build, lint and formatting of changed files passed. Three new inbox tests and both import-boundary tests passed. The full frontend suite finished with 121 passing tests and one failure. It reproduces the previously documented Sales Overview navigation timeout, including in an isolated run; no unrelated navigation code was changed. The production main-chunk size warning remains. Backend typecheck and build passed; 118 unit tests passed with npm test -- --exclude '.tmp/**', and all five HTTP tests passed. The unfiltered backend command also discovered nine unrelated frontend Playwright suites in an existing .tmp copy and failed to load their missing dependency. Live Telegram delivery and visual browser/device checks were not performed for this slice.

## Local cleanup and architecture verification

Frontend 77cc2b9 and backend 84459d6 passed the local browser stack with fixture sign-in and simulated Telegram transport. The run covered stock, COD, digital evidence review, customer reassignment and merge, bilingual sales exports and legacy draft submission. The standalone Chrome suite passed 39 tests. The unit suite increased from 122 to 123 with a Yangon calendar regression test.

Use pnpm 10 and the frozen pnpm lockfile. Run lint, format:check, typecheck, test:ci, build and test:e2e. For the full workflow set ORDEXA_BROWSER_TEST to the absolute path of tests/stack/manual-local.mjs when running the backend stack test on a disposable database. The source TODO count was zero. The main JS bundle measured 766.42 kB before gzip, down from 766.58 kB. The build still warns about chunk size. Hosted authentication and external integrations were outside this run.
