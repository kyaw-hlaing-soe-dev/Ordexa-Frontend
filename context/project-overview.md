# Ordexa for Myanmar online shops

The 20-day MVP serves a shop owner and their customers. Keep existing business isolation. Preserve the public preview separately from authenticated work.

| Domain | Owner or customer outcome |
| --- | --- |
| Shop Management | Configure a shop, manage categories, products, variants, stock and customers, fulfill orders and inspect sales. |
| AI Sales Assistant | Ask questions in Myanmar or English, discover available products, order via Telegram buttons, track personal orders and request human help. |

The earlier POS, expense, subscription, payment and platform administration proposals are historical scope. Preserve existing demo behavior. Defer new work in these areas.

Use the [delivery plan](TASKS.md) for acceptance and the [audit](AUDIT.md) for current capability.

## Local admin preview

The frontend-only admin preview is local development and test functionality. Production builds do not expose `/admin/demo` or the demo workspace. Do not use the preview for real shop operations.

The preview uses the browser-local key `ordexa:admin:demo:v1`. Settings → Reset demo replaces only that snapshot. Never enter real customer details or sensitive suspension reasons. The activity log is editable browser data. Production authorization, real billing and AI limits remain outside this preview.
