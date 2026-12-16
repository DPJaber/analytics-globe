# Architecture

## Data flow

```text
Server page -> safe property list -> Globe
URL property + range -> useAnalyticsQuery
  |- core request -> dedicated totals + country report -> globe / country ranking
  |- organicSearch -> control panel
  `- mounted report cards -> only their required reports
API route -> query validation -> configured property -> analytics service
analytics service -> bounded cache / shared in-flight work -> request limiter -> GA4
```

The URL is the single source of truth for selection. Changing a property preserves the range and other URL parameters. Changing a range preserves the property. Native history updates integrate with Next.js search parameters, so Back and Forward restore both. There is no second selection state to drift out of sync.

## Boundaries

| Module | Responsibility |
| --- | --- |
| `src/lib/gaProperties.js` | Discover configured properties, including gaps in numbering; provide a credential-free public list |
| `src/lib/analytics/query.js` | Validate selections, dates, modes, and response identity |
| `src/lib/analytics/reports.js` | Define GA dimensions, metrics, filters, and card response fields |
| `src/lib/analytics/service.js` | Reuse authenticated clients, execute reports, retain metadata, classify errors |
| `src/lib/analytics/cache.js` | Bounded TTL storage, duplicate request sharing, and concurrency limiting |
| `src/lib/analytics/locations.js` | Position authoritative country rows at labelled country centroids |
| `src/hooks/useAnalyticsQuery.js` | SWR keys, refresh, retries, timeout, and same-selection background loading |
| `src/lib/analytics/policy.js` | Shared report availability and refresh-frequency policy |
| `src/components/cards/AnalyticsCardColumns.js` | Isolated lazy-loaded report rendering and equal-sized slots |
| `src/components/cards/AnalyticsReportCard.js` | Independent loading, errors, retry, unsupported state, and warnings |
| `src/components/ui/info-tooltip.js` | Portalled, hover/focus-accessible explanations without layout height |
| `src/lib/analytics/layout.js` | Validate saved layouts and preserve access to the control panel |

## Caching and freshness

Server cache keys include local property identity, actual GA property ID, service-account email, mode, range, both date endpoints, report, and geographic filter. A remapped property does not reuse data from its previous GA ID. Historical and realtime results cannot collide.

| Query | Server TTL | Browser polling when visible |
| --- | --- | --- |
| Realtime | 10 seconds | 15 seconds |
| Historical range ending in `today` | 60 seconds | 60 seconds |
| Explicit custom end date | 5 minutes | 5 minutes |

The cache stores at most 300 successful responses per process. Concurrent equivalent requests share one promise. Errors are never converted to empty results or cached as successful data. Refresh and retry bypass completed cached responses but can share an already running request. There are no analytics HTTP/CDN caches; responses use private/no-store headers.

The cache is intentionally process-local. Restarting or deploying clears it. Multiple instances have separate caches and quotas; a larger installation should replace this adapter with a shared cache and distributed limiter. The old SQLite cache module and dependency were removed; pre-existing `.cache` files are left untouched and ignored.

## Request budget

The default layout uses seven Google reports on a cold load: two core reports, organic sessions, devices, referrers, browsers, and operating systems. The old endpoint requested roughly thirty reports regardless of the layout. Adding a card only starts its required report; cards sharing a report share the SWR/server key. Demographics starts age and gender in parallel.

Known unsupported reports are resolved locally using the same policy as the API, so they do not create HTTP requests or polling timers. The default realtime layout makes only two browser requests: core (two Google reports) and devices. Custom-period polling was reduced from once per minute to once per five minutes, matching server freshness. Manual refresh still bypasses the server cache.

Google calls are limited to three per property and six per process. Queue lengths are bounded. Each report has a 25-second signal deadline including queue time and a 15-second transport timeout. Client fetches have a 30-second timeout. User-facing errors distinguish invalid selections, access denial, quota pressure, unsupported reports, and upstream failures.

## Rendering

SWR does not retain another selection's previous data. A response must also match the current property and date range before rendering. An old request may complete and populate its own key; it cannot publish into the newly selected key. A failed background refresh retains the last successful data for the same selection, with an explicit warning.

The globe remains mounted when reports load or fail. Viewport updates are throttled to 300 ms rather than rerendering the dashboard on every animation frame. The report columns are a separate memoized boundary with stable callbacks/control props; viewport movement does not update the report panel. Dialogs are loaded and mounted only when opened. The clustering index is built once per fetched point array. Progressive slicing was removed from the globe path because it repeatedly rebuilt that index. Marker filtering uses Supercluster's dateline-aware viewport handling. Memoization observes complete props rather than comparing only the first and last marker IDs.

Rotation updates are capped at about 30 FPS and pause in hidden tabs or during interaction. Desktop columns use three equal `minmax(0, 1fr)` rows within the available viewport height, including empty slots and controls. There is no per-card viewport height or forced minimum to push the stack out of its column. Only long content inside a card scrolls. Mobile uses two equal-height horizontal snap rails: swipe between the three reserved slots. The page and starfield are bounded to the dynamic viewport. Reduced-motion preferences stop decorative background animations.

Metric definitions, freshness/timezone details, geographic precision, unavailable-report explanations, and data warnings appear in portalled tooltips rather than extra paragraphs. Important failures retain inline alerts/retry actions; background-refresh notices use an amber help trigger and a screen-reader status. Chart tooltips are also portalled, eliminating the space formerly reserved above hourly bars. The control panel is pinned and cannot be removed. Map styling uses the installed Mapbox CSS rather than an older remote version.

The service worker caches only immutable Next.js static assets, capped at 100 entries. Analytics, documents, and navigation use the network. Its upgrade removes only older caches owned by this application.
