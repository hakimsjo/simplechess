# Verification · 2026-12-25

## GitHub Pages follow-up

- `PAGES_BUILD=true npm run build`: PASS, separate `dist-pages` output, 17 precache entries, 138.37 KiB. Root build still passes and stays in `dist`.
- Pages-base production browser checks on port 4176: **8/8 PASS (26.9 s)**, desktop 1360×1000 and touch/mobile 390×844, all prior play/bot/offline/promotion scenarios plus manifest start URL/scope, available icon URLs, home link navigation and actual worker registration scope `/simplechess/`.
- Screenshots: `pages-desktop.png`, `pages-phone.png`; original root preview remains at localhost:4175.
- Pages API eligibility probe: authenticated `POST /repos/hakimsjo/simplechess/pages`, `build_type=workflow`, returned **HTTP 422**: `{"message":"Your current plan does not support GitHub Pages for this repository.","documentation_url":"https://docs.github.com/rest/pages/pages#create-a-apiname-pages-site","status":"422"}`. No Pages site was enabled or published; no billing or visibility change.
- Deployment workflow is gated to `main` push/manual only; PR validation builds/tests both bases without publishing. Owner/coordinator must resolve hosting eligibility and approve public game access before merge/deployment. A private source repository does not make a personal Pages site private.

- Production build: PASS (`tsc && vite build`), 17 precache entries, approximately 138 KiB uncompressed including bot and all local assets.
- Vitest: 13/13 PASS. Rules, legal bot replies for all three strengths, bounded search, mate in one, no game mutation, full-history restoration and corrupt-state recovery.
- Playwright production browser tests: 6/6 PASS, Google Chrome on macOS 13; desktop 1360×1000 and touch/mobile 390×844. Three scenarios at each size: markers/keyboard/all bot levels/undo/restore/restart cancellation; controlled service worker/offline reload/offline bot play; capture rings/promotion choice/undo/checkmate restoration.
- Offline test sets the browser context offline before reloading the document, verifies a controlled service worker and cache, then plays d4 and receives a legal bot reply without network.
- Orca browser independently confirmed e2 shows exactly e3/e4 as legal destinations and `navigator.serviceWorker.controller` is present. Visually inspected desktop and phone screenshots.
- Actual production update checked in Orca: an older controlled page showed the waiting-update prompt after rebuilding. Played `1. e4 a5`, clicked the update button, and verified identical saved PGN/history, `Din tur`, active service-worker control and `Redo för offline` after reload.
- `npm audit`: zero vulnerabilities after overriding Workbox's build-time glob/minimatch dependencies to patched versions. Production build passes with the overrides.
- Screenshots: `desktop.png`, `phone.png`, `phone-legal-markers-orca.png`. CI uploads screenshots and failures as `browser-evidence`.

No public deployment or merge. Physical Safari/iPhone installation, screen-reader audit and large-scale bot-strength benchmarking were not performed. Browser support is modern browsers with module workers; the browser installation UI varies. See README for HTTPS/LAN limitations and automated draw behavior.
