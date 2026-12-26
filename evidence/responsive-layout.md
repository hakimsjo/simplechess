# Difficulty and responsive layout verification · 2026-12-26

The opponent row now has an explicit **Svårighetsgrad** badge with a bold 16 px Lugn, Klurig or Skarp label. It uses the same restored/current settings as the bot and has light/dark palettes. New-game changes update it only when the game starts; cancelling preserves the current level.

Desktop uses shared CSS grid rows (`subgrid`) for the opponent, board and human player, placing the aside in the board row. This follows the actual opponent-row height instead of assuming a fixed pixel offset. Mobile retains normal reading order. Its topbar is 52 px instead of 76 px, the heading is 28 px, decorative introductory lines are hidden and gaps are reduced. The board keeps its full available width.

## Layout evidence

Visually inspected the local app in Orca at 375×667, 390×844 and 1360×1000, and checked a 320×568 screenshot. Automated layout checks cover all sizes below in both desktop and touch browser projects. Measurements are CSS pixels, rounded here; complete DOM rectangles are in [layout-measurements.json](layout-measurements.json).

| Viewport  | Board size | Board top–bottom | Aside top | Horizontal overflow |
| --------- | ---------- | ---------------- | --------- | ------------------- |
| 320×568   | 280×280    | 171–451          | 527       | None                |
| 375×667   | 335×335    | 171–506          | 582       | None                |
| 390×844   | 350×350    | 171–521          | 597       | None                |
| 760×1024  | 550×550    | 171–721          | 797       | None                |
| 1024×768  | 610×610    | 345–955          | 345       | None                |
| 1360×1000 | 580×580    | 354–934          | 354       | None                |

The full board, including its 5 px mobile frame, fits the tested phone viewports. At 375×667 and 320×568 the action buttons require vertical scrolling; at 390×844 both buttons fit (bottom approximately 754 px). Short desktop viewports such as 1024×768 still require vertical scrolling to see the bottom of the board. These changes prioritize full-width readable pieces and keep all controls available through normal scrolling. Browser chrome reduces the CSS viewport; physical iPhone/Safari and assistive-technology audits were not performed.

Root screenshots: [375×667](layout-phone-375x667.png), [390×844](layout-phone-390x844.png), [desktop](layout-desktop-1360x1000.png). Dark screenshots are [phone](dark-phone.png) and [desktop](dark-desktop.png). The corresponding `pages-layout-*` files show the project-base build.

## Validation

- Unit suite: 13/13 passed; TypeScript and both root and `/simplechess/` production builds passed.
- Root browser suite: 16/16 passed; GitHub Pages project-base browser suite: 16/16 passed. Covers difficulty selection, cancellation, persisted level and PGN, legal markers, board interaction, all bot strengths, undo, keyboard navigation, cancellation during bot response, promotion, checkmate, light/dark themes, manifest/base paths and offline reload/play.
- New layout regression checks square proportions, no horizontal overflow at six sizes, whole phone boards in view and desktop aside/board top alignment. Both browser projects exercise these checks.
- Local browser command: `CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npx playwright test --config playwright.local.config.ts`; the temporary config only changed the preview host/port to 127.0.0.1:5184 because 4175 was occupied. CI uses the checked-in config and installed Chromium.
- Prettier and `git diff --check` passed. No deployment or merge performed.
