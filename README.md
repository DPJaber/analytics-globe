# Analytics Globe

An interactive Next.js dashboard for Google Analytics 4, with a Mapbox globe and configurable analytics cards.

The data layer loads authoritative totals and country geography separately from the selected reports. Site and date filters live in the URL, report failures remain visible, and realtime uses Google's realtime endpoint.

## Run locally

1. Install dependencies with `npm install`.
2. Configure `.env.local` using the placeholders in [.env.example](.env.example).
3. Give each configured service account access to its GA4 property and enable the Analytics Data API.
4. Start with `npm run dev`.

## Verify

```text
npm test
npm run lint
npm run build
```

For read-only comparisons against Google, start the app on port 3001 and run `npm run verify:live`. Run `npm run verify:reports` to check every supported historical report on the first configured property.

## Documentation

See [Documentation](Documentation/README.md) for architecture, data definitions, API contracts, operations, and verification.

The map uses labelled country centroids. Recent historical results remain subject to Google's processing delay. Unsupported exit/depth analyses are explained in the interface. Credentials and existing property permissions are not changed by the rebuild.
