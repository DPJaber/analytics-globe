# API

## GET `/api/visitors`

| Parameter | Default | Accepted values |
| --- | --- | --- |
| `propertyId` | `1` | Positive configured local property index; not the numeric GA property ID |
| `dateRange` | `7d` | `today`, `7d`, `30d`, `1y`, `all`, `realtime`, `custom-YYYY-MM-DD-YYYY-MM-DD` |
| `scope` | `core` | `core` or `report` |
| `report` | None | Required for report scope; registry key from `reports.js` |
| `refresh` | Off | `1` bypasses a completed server cache entry |
| `mode` | Derived from range | If supplied, must match the selected range |

Examples:

```text
/api/visitors?propertyId=2&dateRange=7d
/api/visitors?propertyId=2&dateRange=realtime
/api/visitors?propertyId=2&dateRange=custom-2026-09-01-2026-09-07&scope=report&report=devices
```

Core response fields: `propertyId`, `propertyName`, `dateRange`, `mode`, `startDate`, `endDate`, `status`, `updatedAt`, `timeZone`, `cache`, `points`, `totalVisitors`, `totalSessions`, `totalPageViews`, `totalUsers`, `warnings`, `unmappedLocations`, and `locationPrecision`.

Report responses have the same selection identity plus `report`, `status`, `cache`, `updatedAt`, `timeZone`, `rowCount`, `warnings`, and their card field. For example, referrers are `{ referrer, count }`, while devices are `{ name, value }`. Unsupported responses have `status: "unsupported"` and a human-readable `message`.

Chart contracts: `peakHours` contains `{ hour, sessions }`; `busiestDays` contains `{ day, value }` with English weekday names; `trafficChannels` contains `{ name, sessions }`. The `socialMedia` report returns `referrers` already filtered to Google's Organic Social/Paid Social channels. Clients should not filter a truncated overall referrer report to derive social traffic.

Cache states are `HIT`, `MISS`, or `BYPASS`. HTTP responses use `Cache-Control: private, no-store` and disable CDN caching. A fetched timestamp is retained on cache hits.

## Errors

Errors have a non-success HTTP status and `{ "error": "human-readable message" }`. They do not contain fabricated points, demo data, or upstream credential objects.

| HTTP status | Meaning |
| --- | --- |
| 400 | Invalid query or request body |
| 403 | Service account does not have access or Data API is unavailable for this configuration |
| 404 | Requested local site is not configured |
| 422 | Google rejects a report/dimension combination for the property |
| 429 | Upstream quota or local queue is busy |
| 502 | Other upstream failure |
| 504 | Timeout |

## POST `/api/visitors`

On-demand geographic details accept a JSON object with `propertyId`, `dateRange`, `country`, optional `city`, and optional `isAggregated`. Use the actual country value from Google. For country markers, set `isAggregated: true` and omit `city`. The response has `details` and individual `reports` with availability information. It does not embed per-location reports in the core payload.

## OPTIONS `/api/visitors`

Returns the safe configured property list. The dashboard receives the same list with the server-rendered page and does not need a discovery request before loading.

## `/cache/stats`

GET returns bounded process-memory cache statistics. DELETE removes expired entries, not live analytics data. Both responses disable HTTP caching.

## Migration

The previous giant response has been split into core and individual report responses. Consumers expecting all chart arrays in the default GET must request report scope. `searchAppearances` was replaced by the accurately named `organicSearchSessions` report field. Geographic points are now explicitly country-level. Details consumers should pass the selected `dateRange` rather than a standalone `startDate`. Existing service-account environment names and dashboard URL parameters remain supported.
