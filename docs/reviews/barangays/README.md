# Know Your Barangay

The homepage links to `government/barangays.html`. Visitors can search all 105 barangays, read a census profile, open official source citations, share a direct profile link, and answer three civic questions with explanations. English and Filipino labels preserve barangay names and census values. The initial profile rotates by calendar day in Asia/Manila; “Surprise me” chooses another profile without favoring a business or official.

## Verified evidence

[Complete source audit, comparison results and date/edition distinctions](verification.md).

On **16 December 2026**, all **105 names, populations and PSGC codes** matched the official PSA 2024 POPCEN table exactly. The census reference date is **1 July 2024**, and the total is **358,267**. All **nine selected office addresses in five barangays** matched the **2026 Citizen’s Charter, 3rd Edition**, directory pp. **1133–1135**. Profile and quiz links point to that edition’s pages. Primary-source text extracts and checksums are retained alongside this review and in the data register. Parallel source acquisition dates are documented separately from the verification date.

The feature is a census explorer rather than a boundary map. It does not invent coordinates, historical stories, officials, amenities or present-day population estimates. For barangays without office evidence, the page says locations are not yet documented and links to the existing city office directory. Headquarters are distinguished from actual transaction and emergency-response venues.

## Maintenance

`data/barangays.json` stores population records, PSA codes, source metadata and the current office directory page map. Address text continues to use `data/service-review.json`, with the feature’s nine addresses independently rechecked against the third edition. The broader service guides retain their existing second-edition references; do not update those references without checking their transaction-specific pages.

Update the primary source extracts, data and checksums together after reviewing a new release. Update the existing Statistics tables if the population data changes. `scripts/render-barangays.js` rejects inconsistent counts, duplicate names/IDs, invalid population values, unknown offices, mismatched barangay locations and invalid directory pages.

Static HTML contains every profile, so records remain available without JavaScript. JavaScript adds selection, search, sharing, daily rotation and the quiz. No account, analytics, remote map or additional dependency is required. The empty government barangay cards and inactive quiz links now lead to this explorer.

## Validation and screenshots

- `npm run build` and `npm run test:layouts`.
- `STATIC_TEST_DIR=dist PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npx playwright test tests/barangays.spec.js tests/template.spec.js tests/interface.spec.js tests/home-redesign.spec.js tests/officials.spec.js --project=chrome --workers=2`.
- Source checks: all 105 primary-source rows and codes; 105 unique IDs; population sum; primary-extract checksums; citation destinations for all profiles and nine offices.
- Browser checks: 1440px and 390px flow, missing search result, share fallback, reloadable permalink, correct/incorrect answers, score/reset, language switching, keyboard selection, unknown hash, JavaScript-disabled records, no horizontal overflow/page errors, and axe WCAG A/AA scan of the explorer.
- `node scripts/capture-barangays.js` produces eight real browser flow screenshots and a gallery at `review-artifacts/know-your-barangay/index.html`. Captures show the homepage invitation, selected profile, sourced feedback and result state on desktop and mobile. These are not mockups.

Final local validation: production build and audit passed; all 10 layout checks passed; the complete browser regression run finished with **35 passed and one existing skipped check**. Formatting and `git diff --check` passed. The refreshed mobile screenshot was visually inspected after updating its source citation to third-edition p. 1135.

CI includes the feature suite. Original screenshot files and the gallery are generated artifacts and stay outside the production build.

Selected review captures are retained here: [homepage](screenshots/home-desktop.png), [barangay profile](screenshots/profile-desktop.png), [quiz feedback on mobile](screenshots/quiz-mobile.png), and [result on mobile](screenshots/result-mobile.png).
