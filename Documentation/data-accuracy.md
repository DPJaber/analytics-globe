# Data accuracy

## Dates and totals

- `7d` means today plus the preceding six days; `30d` means today plus the preceding 29 days. GA resolves these relative dates using the property's timezone.
- `1y` represents a rolling 365-day interval, including today. `all` retains the previous application's lower bound, August 14, 2015.
- Custom start and end dates are validated and passed unchanged to every selected report. Leap days and calendar dates are checked. Reversed ranges are rejected.
- `today` uses historical reporting for the current property-local day. `realtime` uses the realtime endpoint for the last 30 minutes.
- Headline active users, sessions, page views, and total users come from a dedicated report without dimensions. They are never calculated by adding country, city, device, or browser rows.

The control panel displays `activeUsers`. Historical `totalUsers` is a separate API field. Realtime sessions and total users are `null` because those metrics are not requested from the realtime API.

## Metric contracts

| Display | Google source | Interpretation |
| --- | --- | --- |
| Active users / country / device / browser / OS / audience | `activeUsers` | Users within the selected period and dimension |
| Sessions / traffic sources / campaigns / landing pages | `sessions` | Sessions, not users |
| Traffic channels | `sessions` by `sessionDefaultChannelGroup` | Google's channel grouping, not a client-side guess |
| Social media | `sessions` by `sessionSource`, filtered to Organic Social / Paid Social | Filtering happens before ranking; not a subset of the top overall sources |
| Peak hours / weekly traffic | `sessions` by `hour` / `dayOfWeek` | Hours expose the chart's `sessions` field; Google's 0–6 weekdays map Sunday–Saturday |
| Organic sessions | `sessions`, filtered to Organic Search channel | Organic sessions divided by total sessions; not search impressions |
| Page views | `screenPageViews` | Web page and app screen views |
| Events | `eventCount` | Event occurrences |
| Conversions | `keyEvents` | Events designated as key events in GA |
| Session duration | `averageSessionDuration` | Seconds |
| Engagement / bounce rate | `engagementRate` / `bounceRate` | Fraction from Google converted to percentage once |
| Products | `itemsViewed` by `itemName` | Requires ecommerce tracking |
| Site search | `searchTerm` / `eventCount`, filtered to `view_search_results` | Requires search events, typically enhanced measurement |

Category user counts can overlap: one person can use two devices or appear as both new and returning over a period. Adding categories does not yield a unique-user total. Existing category charts calculate percentages over their displayed rows; the report help tooltip explains this explicitly. The country ranking instead uses the dedicated global active-user total as its denominator. Truncated reports carry a warning in the data-notice tooltip. The loyalty chart labels the returning share as Returning, not a cohort retention rate. Hour/day values of zero produce zero-height bars rather than a fabricated minimum bar.

## Geography

The previous city dictionary was keyed only by city name and could match the wrong country. Its persistent fallback could subsequently label a country centroid as a known city. Additionally, adding city active-user counts can overcount people appearing in multiple cities.

The rebuilt default map uses Google's country report and country centroids. Each marker represents a country-level count, not a visitor's precise position. Clusters show the number of country locations, not a distinct-user total. Unknown location categories remain in the API/table data and global totals but are not placed at fabricated coordinates. The dashboard states its geographic precision.

Accurate city markers would require a verified lookup keyed by country and city ID, with resolution outside the core loading path. Country-level display is an intentional accuracy/performance tradeoff.

## Availability and freshness

Realtime supports the map, active users, views, devices, events, and key events. Historical-only cards show an unavailable state, with the reason in a help tooltip, instead of quietly showing today's historical data. Known unavailable combinations make no browser analytics request.

Exit pages are unavailable because the GA4 Data API does not provide the previous `exits` metric. Scroll depth is unavailable because a ratio of scroll events to page views is not a depth measurement. These cards explain their requirements instead of presenting invented values. Exit analysis needs another source such as BigQuery; actual depth analysis needs a custom depth measurement.

Empty results are valid only after a successful Google response. Tracking-dependent reports can be empty when instrumentation is absent. Thresholding, sampling, high-cardinality data loss, and row limits are retained as warnings.

`updatedAt` is when this application fetched the report, not the timestamp of Google's latest processed event. Automatic refresh cannot bypass Google's own processing delay. Compare the same property, timezone, date range, metric definition, and filters when reconciling this dashboard against GA.

Official references: [Core schema](https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema), [realtime schema](https://developers.google.com/analytics/devguides/reporting/data/v1/realtime-api-schema), [realtime reporting](https://developers.google.com/analytics/devguides/reporting/data/v1/realtime-basics), [data freshness](https://support.google.com/analytics/answer/11198161), [quotas](https://developers.google.com/analytics/devguides/reporting/data/v1/quotas).
