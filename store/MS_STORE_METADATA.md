# ShotSmith — Microsoft Store Metadata (EN)

> All user-visible store copy is English. Product name: **ShotSmith**. Publisher: **LxStudio**.

## Identity

| Field | Value |
|---|---|
| Product name | ShotSmith — E-commerce product image studio |
| Publisher | LxStudio |
| Category | Productivity |
| Age rating | Everyone (E) — no adult content, no data collection beyond local processing |
| Primary language | English (United States) |
| Price tier | Free with optional one-time Pro upgrade ($24 one-time) via Paddle (out-of-band) |

## PWABuilder inputs

| Field | Value |
|---|---|
| App URL | https://lm203688.github.io/shotsmith-lx/ |
| Web manifest URL | https://lm203688.github.io/shotsmith-lx/manifest.webmanifest |
| Package name | com.lxstudio.shotsmith |
| Publisher display name | LxStudio |
| Support URL | https://lm203688.github.io/shotsmith-lx/ |

## Short description (31 chars, limit 100)

> E-commerce product image studio

## Long description

Upload a product photo locally, then generate background/scene/shadow variants with your own Gemini image key. Preview variants, download PNG, and keep history. No servers, no accounts, no telemetry.

**Everything is stored on your device.** No servers, no accounts, no telemetry. AI features use your own key (Google Gemini image); requests go directly from your app to that provider — we are not in the middle.

**Free** — no account, no sign-up:
- Manual variants (up to 5/month) + AI image generation (up to 20/month)
- up to 20 AI image generations per month

**Pro (one-time, via Paddle)**: Everything in Free, no monthly limits ($24 once).

**FAQ**

- **Where are my photos processed?** On your device for upload/preview; generation uses your own Gemini image key, so requests go directly from your browser to Google. We are not in the middle.
- **Does it cost extra to generate?** You pay the provider for image generation through your own key. The app is a one-time purchase, not a subscription.
- **Is there a free version?** Yes — manual variants (up to 5/month) and AI generation (up to 20/month) are free. Pro removes the limits.
- **What does Pro cost?** $24 one-time, no subscription.

## Keywords (8)

product photo, background removal, ecommerce, image, amazon, etsy, local, privacy

## Screenshots (1920×1080, English captions — CAPTURE ON A REAL DEVICE BEFORE SUBMITTING)

| File | Caption |
|---|---|
| `screenshots/01-shot1.png` | Upload a product photo locally (stays on your device; when you generate, only the current photo goes to your p |
| `screenshots/02-shot2.png` | AI variants: white background, scene, shadow — your own Gemini image key |
| `screenshots/03-shot3.png` | Preview multiple variants side by side |
| `screenshots/04-shot4.png` | Download PNG at your chosen size |
| `screenshots/05-shot5.png` | IndexedDB history of every variant |

## Icons

- 44×44 (store), 50×50, 120×120, 192×192, 512×512 (repo `icons/`, all generated at assembly).
- Design: product icon glyph, no text.

## Legal / privacy URLs (live)

- Privacy policy: https://lm203688.github.io/shotsmith-lx/pages/privacy.html
- Terms of service: https://lm203688.github.io/shotsmith-lx/pages/terms.html
- Refund policy: https://lm203688.github.io/shotsmith-lx/pages/refund.html

## Release notes

v1.0.0 initial release.

## Open item — out-of-band Paddle (O3)

The Pro upgrade is purchased through **Paddle** (out-of-band checkout), not Microsoft IAP. This path is validated live on PicPress Pro and TextLoom (both MSIX + out-of-band Paddle). If certification flags in-app payments, submit the free-tier store build and keep the PWA (with Paddle Pro) as the full version.
