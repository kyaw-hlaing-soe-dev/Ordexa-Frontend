# Ordexa for Myanmar online shops

The 20-day MVP serves a shop owner and their customers. Keep existing business isolation. Preserve the public preview separately from authenticated work.

| Domain | Owner or customer outcome |
| --- | --- |
| Shop Management | Configure a shop, manage categories, products, variants, stock and customers, fulfill orders and inspect sales. |
| AI Sales Assistant | Ask questions in Myanmar or English, discover available products, order via Telegram buttons, track personal orders and request human help. |

The earlier POS, expense, subscription, payment and platform administration proposals are historical scope. Preserve existing demo behavior. Defer new work in these areas.

Use the [delivery plan](TASKS.md) for acceptance and the [audit](AUDIT.md) for current capability.

## Public admin preview

The frontend-only admin demo is an exception to the deferred platform scope. Open **Demo account → Admin demo** or visit `/admin/demo`. Exit admin returns to the demo dashboard. Anyone with the URL can try the fictional Super Admin account.

The preview uses the browser-local key `ordexa:admin:demo:v1`. Settings → Reset demo replaces only that snapshot. Never enter real customer details or sensitive suspension reasons. All demo visitors sharing one browser profile see the same changes. The activity log is editable browser data. Production authorization, real billing and AI limits remain outside this preview.
