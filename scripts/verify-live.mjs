import assert from 'node:assert/strict';
import nextEnv from '@next/env';
import { analyticsdata, auth as googleAuth } from 'googleapis/build/src/apis/analyticsdata/index.js';
import { getAvailableProperties } from '../src/lib/gaProperties.js';
import { parseDateRange, analyticsUrl } from '../src/lib/analytics/query.js';
import { REPORTS } from '../src/lib/analytics/reports.js';

// Read-only verification. Requires a running application and existing credentials.
nextEnv.loadEnvConfig(process.cwd());
const base = process.env.ANALYTICS_VERIFY_URL || 'http://localhost:3001';
const properties = getAvailableProperties();
assert.ok(properties.length, 'Configure at least one GA property before live verification.');
if (process.argv.includes('--reports')) {
  const results = await Promise.all(Object.keys(REPORTS).map(async (report) => {
    const response = await fetch(`${base}${analyticsUrl(properties[0].id, '7d', report)}&refresh=1`, { signal: AbortSignal.timeout(60_000) });
    const data = await response.json();
    console.log(JSON.stringify({ report, status: response.status, result: data.status, error: data.error }));
    return response.ok && data.status === 'ready';
  }));
  if (results.some((passed) => !passed)) process.exitCode = 1;
} else {
for (const property of properties) {
  const auth = new googleAuth.JWT({ email: property.clientEmail, key: property.privateKey.replace(/\\n/g, '\n'), scopes: ['https://www.googleapis.com/auth/analytics.readonly'] });
  const client = analyticsdata({ version: 'v1beta', auth });
  for (const range of ['7d', 'custom-2026-09-01-2026-09-07', 'realtime']) {
    const query = parseDateRange(range);
    const live = query.mode === 'realtime';
    const metrics = live ? ['activeUsers', 'screenPageViews'] : ['activeUsers', 'sessions', 'screenPageViews', 'totalUsers'];
    const requestBody = { metrics: metrics.map((name) => ({ name })), ...(live ? { minuteRanges: [{ startMinutesAgo: 29, endMinutesAgo: 0 }] } : { dateRanges: [{ startDate: query.startDate, endDate: query.endDate }] }) };
    const [upstreamResult, responseResult] = await Promise.allSettled([
      client.properties[live ? 'runRealtimeReport' : 'runReport']({ property: `properties/${property.propertyId}`, requestBody }, { timeout: 15_000, retry: false }),
      fetch(`${base}${analyticsUrl(property.id, range)}&refresh=1`, { signal: AbortSignal.timeout(30_000) }),
    ]);
    assert.equal(responseResult.status, 'fulfilled', 'Application did not respond.');
    const response = responseResult.value;
    const actual = await response.json();
    if (upstreamResult.status === 'rejected') {
      const status = Number(upstreamResult.reason.response?.status || upstreamResult.reason.code);
      if (status === 403 || status === 401) {
        assert.equal(response.status, 403);
        console.log(JSON.stringify({ property: property.name, range, accessDeniedByGoogle: true, applicationReportsError: true }));
        break;
      }
      console.error(JSON.stringify({ property: property.name, range, upstreamStatus: status || 'network-error' }));
      process.exitCode = 1;
      break;
    }
    const upstream = upstreamResult.value;
    assert.equal(response.status, 200, actual.error);
    assert.match(response.headers.get('cache-control'), /no-store/);
    assert.equal(actual.propertyId, property.id);
    assert.equal(actual.dateRange, range);
    const values = upstream.data.rows?.[0]?.metricValues?.map((metric) => Number(metric.value)) || metrics.map(() => 0);
    assert.equal(actual.totalVisitors, values[0]);
    assert.equal(actual.totalPageViews, values[live ? 1 : 2]);
    assert.equal(actual.totalSessions, live ? null : values[1]);
    console.log(JSON.stringify({ property: property.name, range, matchedGoogle: true, activeUsers: actual.totalVisitors, locations: actual.points.length, timeZone: actual.timeZone }));
  }
}
}
