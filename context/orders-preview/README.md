# Web manual orders

The authenticated workspace uses ManualOrders. The existing demo retains its own example data. The inventory pilot hides orders unless the staging build explicitly enables VITE_MANUAL_ORDERS. Keep VITE_INVENTORY_PILOT enabled for that build. The backend separately restricts the staging shop.

Staff search the catalog by SKU or name, add quantities and review the MMK total before submitting. Exact phone lookup is scoped to the active shop. For digital orders, submit the transfer reference, amount and screenshot from the order. Managers compare the proof against the receiving account. Collect and settle COD separately. Refunds record transfers performed elsewhere.

Balances use the filtered orders' creation dates in Asia/Yangon. Historical records without workflow evidence are excluded from balances. Receipts and completed refunds are shown separately. A pending transfer under review is excluded from both customer debt and receipts. The queue currently fetches the entire shop order list. Add pagination and server-side reporting before expanding to high-volume shops.

## Verification

Local Chrome screenshots use synthetic data. See [desktop](orders-wide.png), [Myanmar phone queue](orders-my.png) and [phone checkout](orders-phone.png). Tests passed for 96 frontend cases and 32 Chrome regressions. Type checking, lint, formatting, generated types and production build passed. The build still warns about chunks over 500 kB. The production dependency scan reported zero known issues. No TODO or FIXME markers remain in the orders feature.

For the authenticated loopback fixture, run the backend test:stack script against the disposable ordexa_stack database with ORDEXA_BROWSER_TEST set to the absolute path of tests/stack/manual-local.mjs in this repository. The fixture uses Chrome, Vite, the real API and PostgreSQL with test identities. It covers COD through settlement and staff evidence through manager verification. Real Clerk, private staging, hosted rollbacks, slow uploads and comprehensive keyboard and assistive technology checks remain open.

## Monochrome order screens

The [demo desktop list](demo.png) and [Myanmar mobile list](demo-my.png) use a single summary row, collapsible filters and clickable order numbers. Signed-in shops retain the staff or manager workflow. Both views use text and icons for state, black primary actions and neutral separators. Payment evidence keeps its original colors.

Verified the demo in Chrome at 360, 768, 1280 and 1440 pixels in both languages. The signed-in fixture passed COD settlement and payment review with local test identities. All 96 unit tests passed. The changes are local and require a frontend deployment for hosted users.
