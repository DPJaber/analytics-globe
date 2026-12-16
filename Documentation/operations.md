# Operations

## Configuration

Use the existing `.env.local` or the placeholder `.env.example`. Each property requires:

```text
GA_PROPERTY_1_ID=<numeric Google Analytics property ID>
GA_PROPERTY_1_NAME=<display name>
GA_PROPERTY_1_LINK=<site URL>
GA_PROPERTY_1_CLIENT_EMAIL=<service account email>
GA_PROPERTY_1_PRIVATE_KEY=<service account PEM key with escaped newlines>
NEXT_PUBLIC_MAPBOX_TOKEN=<public Mapbox token>
```

Repeat with indices 2, 3, etc.; numbering gaps are supported. The old lowercase `_link` suffix also works. Only fully configured properties appear. Grant each property's configured service account access in GA property access management and enable the Analytics Data API for its Google Cloud project. Google credentials remain server-only.

The existing `.env.local` is tracked in this checkout. New ignore rules do not untrack existing files. If this repository is published, remove credentials from version control and rotate any exposed keys. The rebuild does not alter the supplied credentials or their access permissions.

## Commands

```text
npm install
npm run dev
npm test
npm run lint
npm run build
npm start
```

For production verification on a separate port:

```text
node node_modules/next/dist/bin/next start -p 3001
npm run verify:live
npm run verify:reports
```

The verifier defaults to `http://localhost:3001`; set `ANALYTICS_VERIFY_URL` to another local application URL if necessary. Live verification reads Google reports and consumes normal reporting quota. It never modifies GA configuration or events.

## Deployment

Use a Node runtime. There is no native SQLite dependency or writable-disk requirement in the analytics path. Set server environment variables on the deployment host and the public Mapbox token before building. Do not add external CDN caching for analytics routes. The historical cache is per process and short-lived.

The application inherits the original public API access model: it has no login gate. Deployment must use the intended access controls for the audience allowed to see these reports. Authentication is a separate integration from this analytics rebuild.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| One site reports access denied | Confirm its numeric GA property ID and grant that site's configured service account property access |
| All sites fail | Check Google credentials, Analytics Data API enablement, outbound connectivity, and deployment environment |
| Today's report differs from realtime | These are different reporting windows and processing pipelines; select the matching mode |
| Counts differ from GA | Match active users vs total users, property timezone, range, and filters; consider processing and threshold warnings |
| A card is empty | Confirm tracking for that event or ecommerce feature; empty is distinct from an error |
| An old snapshot remains after refresh | Hover/focus the date, active-user label, or Refresh button to check fetch time; an amber report help icon explains a failed refresh. Previous data is retained only for the same selection |
| Map fails but charts work | Check Mapbox token restrictions and map/style network access |
| More rows are available than fit | Scroll the list inside its equal-height card; on mobile swipe a card group sideways to reveal the next slot |

The latest follow-up verification passed for all four currently configured sites. The earlier `Matrix-Portfolio` access denial belongs to an older supplied configuration; it is not a current blocker. If an access-denied site is configured again, permissions must be corrected in Google Analytics; refreshing cannot grant access.
