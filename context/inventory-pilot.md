# Private inventory pilot

Build with VITE_INVENTORY_PILOT=true and the correct public Clerk key. Pair it with the matching API configured for the approved shop. UI navigation is only a convenience. Server access checks remain authoritative. The public demo stays separate.

## Shop workflow

- Products supports simple items or up to 100 variants in one save. Add custom options, enter each SKU, price and opening quantity, and select a location. Edit price also lets you adjust shop and location thresholds. A blank local threshold disables that alert.
- Import file accepts UTF-8 CSV or a single worksheet XLSX up to 64 KiB and 100 data rows. Replace the template samples. Use text for SKUs, plain values and the existing warehouse code or leave it blank for the default. Review the matching product and location. Updating details also renames the parent product for siblings. Replace stock affects just the displayed location. Confirm within 15 minutes.
- Start or resume a stock count for a location. Leave uncounted items blank. Enter zero to clear a balance. Save a draft before closing. Drafts last seven days. Recount flagged rows and save the draft again before final review. Check corrections in recent stock changes.
- Record external sales once as a removal with a receipt reference. Keep the independent sales record during the pilot. Refresh in the same browser tab and retry the same form values after an uncertain save. A different tab does not share the pending key. Check history first if changing devices.

## Verification

Run the backend test:stack with ORDEXA_BROWSER_TEST set to the absolute path of tests/stack/pilot-local.mjs and an isolated loopback ordexa_stack database. The test identity is limited to that Vite process. The test saves two variants, reloads, replaces stock from CSV, saves and resumes a count, confirms a correction and checks the Myanmar narrow-screen layout. It passed locally.

95 frontend tests and 32 Chrome scenarios passed. The inventory browser suite now checks current SKU search and receipts. The former barcode, purchase order and return flow is outside the pilot. Lint, formatting, typecheck and production build passed. The main bundle still exceeds 500 kB. Product source TODO count is zero. Live Clerk sessions, remote CI, hosted data, production monitoring, rollback and launch remain unverified.
