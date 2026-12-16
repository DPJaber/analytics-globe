# Verification

Verified locally on October 2, 2026 using the supplied configuration. No GA settings, permissions, events, or credentials were changed.

## Automated checks

- `npm test`: 18 passing regression tests covering ranges, leap dates, invalid queries, response identity, metric/chart contracts, every selectable card's data source, complete date propagation, cache isolation/expiry/refresh/single-flight behavior, concurrency limits, queue cancellation, failure recovery, core totals, unknown geography, realtime availability, refresh policy, metadata warnings, HTTP errors, property numbering gaps, and saved layouts.
- `npm run lint`: no errors. Three existing image-optimization warnings remain for favicon/map preview images.
- `npm run build`: production build passes. Existing metadata-base warning remains; configure the deployment's site URL separately if social metadata requires it.
- `git diff --check`: passes.

## Live Google comparisons

`npm run verify:live` compares fresh application totals against a separate direct Google request with identical metrics and dates. In the latest follow-up run, active users, sessions, and views matched for all four currently configured sites, across the seven-day preset, September 1–7 custom interval, and realtime window: 12 matching comparisons. Configuration was read as supplied, not edited.

During the earlier rebuild, five accessible sites produced 15 matching comparisons, and `Matrix-Portfolio` was denied by Google with a corresponding application HTTP 403. That site is not part of the latest supplied configuration; the earlier denial is historical evidence, not a current blocker.

`npm run verify:reports`: all 29 supported historical report definitions returned successful ready responses on the first configured property. This checks the live dimension/metric/filter combinations, including site search, key events, traffic channels, and filtered social traffic. An empty successful report does not confirm that the associated site has implemented its tracking events.

## Browser checks

- Verified actual site switching preserves the selected range.
- Verified preset selection updates the URL and reports.
- Verified custom dates enable Apply, preserve the property, update the full URL range, and display the matching live totals.
- Verified realtime displays the 30-minute window and explicit availability messages for historical-only cards.
- Injected delayed fixture responses in an isolated browser page: the old site's response could not overwrite the current site; manual refresh requested a server-cache bypass; Back restored the matching site and data. Fixtures do not write to the server or Google.
- Checked rendering at desktop and mobile dimensions, then corrected shrinking/overflow and transparent-card readability.
- Asserted six equal-sized slots, matching card/slot heights, no vertical column overflow, and no page/starfield overflow at 1440×900, 1280×720, 1024×600, 768×1024, 390×844, and 360×640. Long card lists and very short control panels can scroll internally without changing slot height.
- Verified metric explanations on hover and keyboard focus, with tooltip bounds inside the viewport. Mobile rail swipes reveal the next complete card.
- Exercised real remove/add flows for Peak Hours, Busiest Days, Traffic Channels, and Social Media; the charts show nonzero live values and preserve equal slot heights.
- Verified the default realtime layout requests only core and devices; historical-only cards immediately become unavailable without an HTTP request.
- Browser reported no uncaught application errors during the checks.

Reusable browser checks are in `tests/browser-race.js`, `tests/browser-date-range.js`, `tests/browser-layout.js`, `tests/browser-card-flow.js`, and `tests/browser-update-policy.js`. With an isolated agent-browser session open on the local dashboard, evaluate the files using the browser's stdin evaluation. These are separate from the Node unit-test command. Start on property 1 with the default layout; reload between layout-changing checks. The card-flow check restores the session's original saved layout. The date dialog check waits for lazy-loaded controls rather than assuming they are ready after a fixed 100 ms.

Screenshots: [desktop](dashboard-desktop.png), [mobile](dashboard-mobile.png).

## Practical limits

These results verify local correctness and normal interaction, not a multi-instance production load benchmark. The process-local cache/limiter does not coordinate quotas across separate deployment instances. Google's processing lag, privacy thresholds, and underlying tracking quality remain outside the application. Geographic visualization intentionally uses country-level precision.
