# Analytics Globe documentation

The dashboard presents Google Analytics 4 data using an interactive globe and independently loaded report cards.

- [Architecture](architecture.md): request flow, module boundaries, caching, and rendering.
- [Data accuracy](data-accuracy.md): metric definitions, date handling, geographic precision, and Google limitations.
- [API](api.md): query parameters, response contracts, errors, and compatibility changes.
- [Operations](operations.md): configuration, local commands, deployment, and troubleshooting.
- [Verification](verification.md): automated tests, live comparisons, and browser checks.

The rebuild addresses site/filter mismatches, custom end dates, false realtime reporting, hidden report failures, excessive upstream requests, synchronous cache IO, and stale map rendering.

The card-layout follow-up restores equal viewport-bound slots, moves explanations into hover/focus tooltips, isolates cards from globe movement, lazy-loads settings, and reduces unnecessary refreshes. Phone layouts use sideways card swipes. It also corrects hourly/weekday chart contracts and provides complete traffic-channel and social-channel data sources.
