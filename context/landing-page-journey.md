# Landing Page Journey

## Current seller flow — 24 December 2026

The public page uses the finalized **Odexa Seller Ops Order Manager** brief. This supersedes the older landing copy about counter sales, customer shopping carts and plan entitlements. It does not migrate authenticated API contracts or demo workspace data.

1. Arrive in Myanmar by default, with the existing persistent English/Myanmar language switch.
2. Understand that sellers confirm sales in TikTok, Facebook or Messenger, then copy the confirmed message into the Odexa Telegram Bot.
3. Explore three illustrative UI cards: customer detail parsing with duplicate protection; 1–2 letter item lookup, quantities 1/2/3/5 and Custom Item; dashboard delivery stages and COD/payment tracking.
4. Save directly as CONFIRMED with automatic inventory deduction. Follow CONFIRMED → PACKING → OUT_FOR_DELIVERY → DELIVERED. The previews describe the product flow; they do not call a backend.
5. Try the existing stock demo, adapted to paste → review → save. Stock remains eight until saving two tees, then becomes six. Replay resets only local illustration state.
6. Read seller questions and continue to the existing demo dashboard or sign-in route.

## Visual direction

White surfaces, black ink and neutral borders replace the older violet homepage direction. Existing Roboto, Bebas Neue and Noto Sans Myanmar fonts are reused. The shared logo is an inline SVG reconstruction of the supplied rounded black badge and white monogram, also used as the favicon. The landing logo has a fixed 40 × 40 footprint, a short fade/scale reveal and a gentle hover lift; reduced motion disables both.

The old feature carousel and plan marketing are no longer rendered. Existing components and routes are reused, with no new package or route. Unused historical assets and plan components remain in the repository.

## Verification

Chrome smoke tests cover language persistence, demo navigation, both languages at 375 px and 1280 px, no horizontal overflow, mobile menu Escape/focus behavior, the four delivery stages, absence of obsolete commerce copy, logo dimensions and reduced-motion CSS. Desktop English and mobile Myanmar screenshots were reviewed. Typecheck and production build pass. See the progress tracker for full checks and outstanding warnings.

## Seasonal green accents

At the owner's request, the homepage now uses muted evergreen (#28634d) for primary actions, confirmation previews and selected items, with pale green supporting surfaces. The closing CTA uses a deep evergreen background. Decorative snow dots and a small snowflake add a Christmas feel. Snowfall runs once for 4.5 seconds and is static under reduced motion; it never captures pointer events. Branding and seller workflow copy remain intact.

The owner subsequently requested a brighter accent: primary actions now use emerald #34d399 with dark #062b20 labels and #10b981 hover states. This replaces the muted evergreen button palette above.

## Animated Telegram hero

The hero now reuses the original waving cartoon mascot in an emerald social-order scene. Recognizable TikTok, Messenger and Facebook icons surround the bot; small message envelopes travel toward it, followed visually by a compact CONFIRMED dashboard summary. Bilingual labels explicitly describe seller copy/paste of confirmed chats, not automatic platform integration. This replaces the larger hero receipt while preserving the three-step previews below. Motion finishes within 4.8 seconds and can be restarted with an accessible replay button. Reduced motion keeps the scene static.

## Button reference styling

The supplied button reference now defines homepage action finishes: blue pills for workflow/sign-in, violet raised dashboard links, orange demo controls with a black offset shadow, and green confirmation pills. The stock demo changes from orange to green for its save-confirmed step. The confirmed status badge includes a decorative green light. Existing destinations and localized labels are preserved. Hover/press movement respects reduced motion.
