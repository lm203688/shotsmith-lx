# ShotSmith
> E-commerce product image studio
Upload a product photo locally, then generate background/scene/shadow variants with your own Gemini image key. Preview variants, download PNG, and keep history. No servers, no accounts, no telemetry.
## Features
- Upload a product photo locally (stays on your device; when you generate, only the current photo goes to your provider)
- AI variants: white background, scene, shadow — your own Gemini image key
- Preview multiple variants side by side
- Download PNG at your chosen size
- IndexedDB history of every variant
- Installable PWA (Windows, macOS, Linux, Android, iOS browsers)
## Privacy
All data stays on your device. No servers, no accounts, no telemetry. AI features use your own key (Google Gemini image (bring your own key)): requests go directly from your browser to the provider you configure. We are not in the middle.
## Pricing
- **Free**: Manual variants (up to 5/month) + AI image generation (up to 20/month)
- Free includes up to 20 AI image generations per month.
- **Pro**: Everything in Free, no monthly limits — $24.
## Costs
Image generation is billed to you by the provider through your own key. The app is a one-time purchase, not a subscription.
## Install
- **PWA**: deploy to any static host and install from the browser.
- **Microsoft Store**: packaged via PWABuilder (MSIX).
## License
MIT.
