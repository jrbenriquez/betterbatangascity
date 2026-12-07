# Officials directory review

Reviewed on 7 December 2026. [Official sources, record dates, reconciled names and complete roster](../../references/batangas-city-officials-2026.md).

## Coverage

- Homepage: current city mayor and vice mayor.
- Both government pages: mayor, vice mayor, all 12 city councilors, Liga president and SK Federation president (16 people).
- Government office cards: 16 verified department/division heads across the existing 17 office cards. The slaughterhouse head and any current IPMR appointment are explicitly unverified. No person is invented for either gap.
- Verified names are in the exported HTML and survive English/Filipino switching. The absent React source tree was checked; this repository's current default branch ships a static site.
- Unsupported individual contacts, hours, photographs and committee assignments are omitted. Existing service destinations are retained. Unrelated barangay template cards, site notices, footer placeholders and other unfinished content are outside this city leadership change.

## Validation

- `npm run audit:template`: passed.
- `npm run test:layouts`: all 10 passed.
- `npm run build`: passed.
- Browser regression suite (`template`, `interface`, `home-redesign`, `officials`): 27 passed and one existing skipped test before the additional service-navigation check. Final officials suite: all 8 passed.
- `git diff --check` and Prettier on changed files: passed.
- Local browser: Playwright Chrome for Testing 149, supplied through the repository's existing `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` override. The machine has no system Google Chrome. PR CI uses the existing Chrome project.

The six screenshots below were visually inspected. Leadership names and positions wrap within cards; no horizontal overflow or page JavaScript errors occurred at 1440px or 390px. English → Filipino → English switching retained every person's name and translated every displayed position. JavaScript-disabled pages still displayed the roster.

Interaction checks: both language buttons update the displayed labels; the homepage's View All Officials link opens the complete government roster; the directory breadcrumb returns to Government; all 16 retained department service destinations return HTTP 200. Official source links use the URLs checked during research. Unsupported card phone/email actions were removed.

The existing site palette, typography and responsive grid rules are reused. No visual assets, personal portraits or new design system were introduced. The change is confined to the officials directory, its evidence, translation labels and tests.

## Rendered pages

| Page       | Desktop (1440px)                  | Mobile (390px)                   |
| ---------- | --------------------------------- | -------------------------------- |
| Homepage   | [Screenshot](home-1440.png)       | [Screenshot](home-390.png)       |
| Government | [Screenshot](government-1440.png) | [Screenshot](government-390.png) |
| Officials  | [Screenshot](directory-1440.png)  | [Screenshot](directory-390.png)  |

Reproduce with a fresh build, then `STATIC_TEST_DIR=dist npx playwright test tests/officials.spec.js --project=chrome --workers=2`. Screenshots are written to `test-results/officials-*.png`.
