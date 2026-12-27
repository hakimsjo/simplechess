# Swedish / English and footer removal

Verified on 2026-12-27 using the production builds and installed Google Chrome on macOS. Swedish remains the default; the header offers Svenska / English and stores the preference separately from the game in `simplechess-language`.

The catalog covers static text, theme labels, dialogs, installation help, game status and draw reasons, notices, board square and promotion accessibility labels, page title, description, and both installation manifests. Language changes update text in place and preserve game state, selected pieces, difficulty, color, theme, and event handlers. Move history retains standard SAN notation in both languages.

The footer and its CSS were removed, together with callbacks that wrote to `offline-state`. Service-worker registration, precaching, offline play, periodic update checks, and save-before-update behavior remain in place. Both language manifests are precached under the correct build base.

Validation:

- `npm run format:check`: passed.
- `npm test`: 17 tests passed, including preferences, blocked storage, interpolation, and the existing rules, bot, and storage coverage.
- `npm run build` and `PAGES_BUILD=true npm run build`: passed.
- Full Playwright suite: 32/32 passed for `/` and 32/32 passed for `/simplechess/`, across desktop and phone projects.
- New browser cases cover live switching with an already-selected piece, legal-move labels, persistence without saved-game mutation, English gameplay and move counts, setup/help, promotion, restored checkmate, invalid saved data, worker failure, blocked storage, localized manifest paths and icons, and real offline reload/play/switching with no page errors.
- Existing browser cases cover all difficulty levels, keyboard input, undo, restoration, fullscreen, themes, pacing, promotion, checks, board geometry, and production offline gameplay. Phone layout checks include 320×568, 375×667, and 390×844; tablet and desktop checks include 760×1024, 1024×768, and 1360×1000.

Local previews used ports 4285 and 4286 because port 4175 was occupied. A temporary Playwright config outside the repository changed only preview URLs and disabled managed server startup; the committed CI configuration remains unchanged. `CHROME_PATH` selected the installed Chrome, matching the existing documented macOS workaround.

Screenshots:

- [English desktop](english-desktop-1360.png)
- [English phone](english-phone-375.png)
- [English desktop, Pages build](pages-english-desktop-1360.png)
- [English phone, Pages build](pages-english-phone-375.png)

Physical iPhone/Safari installation and a manual screen-reader audit were not performed. Browser-owned installation dialogs use the browser/OS language; an already installed app name may require reinstalling to follow a changed manifest language.
