# UI Context

## Theme

Ordexa uses light mode on all routes. White cards and near-black actions sit on a neutral canvas. Use deep teal for selection, focus and charts. Keep the animated robot and its replay control on the landing page. Respect reduced motion. Seller pages use one PageHeader with the mobile menu trigger and page actions. Shop identity and account controls belong in the sidebar.

Define shared tokens in `src/styles/globals.css` with Tailwind CSS v4 `@theme` support (and printable receipt rules in `src/styles/print.css`). Feature components use shared tokens such as `bg-[var(--color-surface)]`, `text-[var(--color-text-body)]`, `border-[var(--color-border-card)]`, and `text-[var(--color-brand)]` or Tailwind theme utilities (`bg-surface`, `text-text-body`, `border-border-card`, `text-brand`).

| Role | CSS token | Value |
| --- | --- | --- |
| Workspace background | `--color-surface-subtle` | `#ffffff` |
| Card and dialog surface | `--color-surface` | `#ffffff` |
| Sidebar and auth backdrop | `--color-surface-shell` | `#f7f8f8` |
| Table row hover | `--color-row-hover` | `#eff3f2` |
| Card and row border | `--color-border-card` | `#d5dada` |
| Form control border | `--color-border-control` | `#7b8794` |
| Primary text | `--color-text-body` | `#252727` |
| Form labels | `--color-label` | `#151616` |
| Secondary text | `--color-muted-text` | `#505858` |
| Brand and primary actions | `--color-brand` | `#151616` |
| Primary action hover | `--color-brand-hover` | `#000000` |
| Active navigation tint | `--color-brand-soft` | `#e9f6f3` |
| Success | `--color-success` | `#166534` |
| Warning | `--color-warning` | `#b45309` |
| Error and destructive actions | `--color-danger` | `#b91c1c` |

Use `text-on-brand` for solid brand and danger buttons. Keep printed receipts light.

## Typography

Myanmar Unicode is the first-visit language. English is available through the existing language switch, and a visitor’s choice is saved locally. Use Noto Sans Myanmar first for Myanmar interface text and Roboto first for English.

| Role | Font stack | Usage |
| --- | --- | --- |
| Application UI | Roboto, Noto Sans Myanmar, system sans-serif | Use 15 px body text and 26 px desktop page titles. Vite bundles the Latin and Myanmar variable fonts from Fontsource through the global stylesheet. |
| Tables and forms | Same application font stack | Use 14–16 px text with extra line height for Myanmar. Allow longer labels to wrap and controls to grow. |
| Financial and stock figures | Roboto with tabular numerals | Right-align amounts and quantities in tables. Display currency in MMK and use Asia/Yangon for business dates. |

Body text uses weight 550, controls and labels use 600–650, and primary headings use 700. Allow a 1.8 line height for Myanmar text. The English landing page retains its Bebas Neue display face.

Test English and Myanmar Unicode labels at 375 px and at 1280 px or wider. Check for clipped Myanmar glyphs in form controls, status badges, and table rows.

## Border Radius

| Context | Tailwind utility | Radius |
| --- | --- | --- |
| Sidebar links | `rounded-ds-sm` | 6 px |
| Compact buttons, inputs, and status badges | `rounded-ds-md` | 8 px |
| Alerts and Telegram message previews | `rounded-ds-base` | 10 px |
| Cards and KPI tiles | `rounded-ds-lg` | 12 px |
| Dialogs and authentication cards | `rounded-ds-xl` | 12 px |

## Status Indicators

Use text and color together. Show NEW in neutral, CONFIRMED in blue, PACKED in amber, DELIVERED in green and CANCELLED in red. Separate Telegram drafts from recorded orders. Pair stock badges with available quantities. Distinguish draft plans, owner review and dated evidence.

## Component Library

The application uses React 19, strict TypeScript, Tailwind CSS v4, shadcn/ui primitives (`src/shared/components/ui/`), and Lucide icons. Compose shared buttons, form fields, data tables, status badges, KPI cards, feedback states, and dialogs from reusable React components in `src/shared/components/`. Keep feature-specific behavior in the corresponding screens under `src/features/` and server-enforced rules in the backend.

Use accessible names for controls, visible keyboard focus, and keyboard dismissal and focus restoration for dialogs and drawers. Give tables and forms appropriate loading, empty, error, and success states.

## Layout Patterns

- **Dashboard shell.** Show the active business name and MMK in the sticky navbar alongside the language selector and account controls. Where a user can switch businesses, clear prior business data from view while the new context loads. Show navigation for the user's authorized areas.
- **Responsive navigation.** Use a collapsible desktop sidebar and a mobile drawer. Use workspace padding of 16 px on mobile and 24 px on desktop.
- **Operational lists.** Put search and relevant filters above tables. Keep row actions consistent. On mobile, use a scrollable table or stacked rows that retain identifiers, statuses, and essential actions.
- **Analytics.** Group live metrics with date filters, shop, period and MMK. Provide accessible summaries and distinguish unavailable values from zero.
- **Telegram.** Show order source, history and human handover state to authorized users.
- **Marketing.** Keep observation dates, sources and limitations visible beside findings. Separate plan suggestions from actual performance.

## Icons

Use Lucide React stroke icons. Use 14 px for compact actions, 16 px in forms and the navbar, and 20 px for navigation and KPI icons. Examples include `LayoutDashboard`, `ShoppingBag`, `Package`, `Receipt`, and `Bot`. Give icon-only buttons accessible labels.

## Local redesign checks

The local suite passed 133 unit tests and 40 Chrome checks. With ORDEXA_VISUAL_QA=1 the manual stack checks route identity, a single main heading and horizontal overflow in both languages at seven widths from 360 to 1920 px. Sales checks switch between net MMK and delivered order counts. The stack uses fixture authentication and Telegram responses. Live sign-in, real bot delivery and Safari remain unverified. The production build reports a large entry chunk. No TODO markers were found under src.
