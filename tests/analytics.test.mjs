import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDateRange, parseQuery, analyticsUrl, matchesQuery } from '../src/lib/analytics/query.js';
import { ReportCache, RequestLimiter, cacheKey, cacheTTL, reportCache } from '../src/lib/analytics/cache.js';
import { REPORTS, CARD_REPORTS, buildReportRequest } from '../src/lib/analytics/reports.js';
import { loadCore, loadReport, publicError, reportWarnings } from '../src/lib/analytics/service.js';
import { fetchAnalytics } from '../src/lib/analytics/fetcher.js';
import { getAvailableProperties, getPropertyList, getPropertyById } from '../src/lib/gaProperties.js';
import { normalizeLayout } from '../src/lib/analytics/layout.js';
import { CARD_TYPES } from '../src/lib/cardTypes.js';
import { pollingInterval, unavailableReport } from '../src/lib/analytics/policy.js';

const property = { id: 90, propertyId: 'test-property', name: 'Fixture', clientEmail: 'fixture@example.test' };
const row = (dimensions, metrics) => ({ dimensionValues: dimensions.map((value) => ({ value })), metricValues: metrics.map((value) => ({ value: String(value) })) });
const historical = { ...parseDateRange('7d'), dateRange: '7d' };

test('refresh policy matches freshness and skips unsupported report requests', () => {
  assert.equal(pollingInterval('realtime'), 15_000);
  assert.equal(pollingInterval('7d'), 60_000);
  assert.equal(pollingInterval('custom-2026-09-01-2026-09-07'), 300_000);
  assert.equal(unavailableReport(null, 'realtime'), null);
  assert.equal(unavailableReport('devices', 'realtime'), null);
  assert.equal(unavailableReport('browsers', '7d'), null);
  assert.match(unavailableReport('browsers', 'realtime'), /not available in realtime/);
  assert.match(unavailableReport('exitPages', '7d'), /exits/);
  assert.equal(unavailableReport('constructor', 'realtime'), null);
});

test('every selectable report card has a data source, including traffic channels', () => {
  for (const card of Object.keys(CARD_TYPES)) {
    if (['unifiedControl', 'topLocations'].includes(card)) continue;
    assert.ok(CARD_REPORTS[card]?.length, `Missing source for ${card}`);
  }
  assert.deepEqual(REPORTS.trafficChannels.parse([row(['Organic Search'], [12])]), {
    trafficChannels: [{ name: 'Organic Search', sessions: 12 }],
  });
});

test('saved layouts keep controls accessible and reject invalid or duplicate cards', () => {
  assert.deepEqual(normalizeLayout({ left: ['devices', 'devices'], right: ['devices', 'browsers', 'constructor'] }), {
    left: ['unifiedControl', 'devices', null], right: [null, 'browsers', null],
  });
  assert.equal(normalizeLayout({ left: 'broken' }).left[0], 'unifiedControl');
  assert.equal(normalizeLayout({ left: [], right: ['unifiedControl'] }).left[0], 'unifiedControl');
});

test('ranges use inclusive GA property-timezone relative dates and preserve both custom endpoints', () => {
  assert.deepEqual(parseDateRange('7d'), { mode: 'historical', startDate: '6daysAgo', endDate: 'today' });
  assert.equal(parseDateRange('30d').startDate, '29daysAgo');
  assert.equal(parseDateRange('1y').startDate, '364daysAgo');
  assert.deepEqual(parseDateRange('custom-2024-02-29-2024-03-04'), { mode: 'historical', startDate: '2024-02-29', endDate: '2024-03-04' });
  assert.equal(parseDateRange('realtime').startDate, null);
  for (const value of ['unknown', 'constructor', 'custom-2025-02-29-2025-03-01', 'custom-2025-04-31-2025-05-01', 'custom-2025-04-02-2025-04-01']) assert.throws(() => parseDateRange(value));
});

test('query validation prevents malformed sites and conflicting realtime modes', () => {
  for (const id of ['NaN', '1x', '0', '-1', '1.1', '9007199254740993']) assert.throws(() => parseQuery(new URLSearchParams({ propertyId: id })));
  assert.throws(() => parseQuery(new URLSearchParams({ dateRange: 'realtime', mode: 'historical' })));
  assert.equal(parseQuery(new URLSearchParams({ dateRange: 'today' })).mode, 'historical');
  assert.equal(parseQuery(new URLSearchParams({ dateRange: 'realtime' })).mode, 'realtime');
});

test('site and filter response identity guards reject an old site or date range', () => {
  const original = { propertyId: 1, dateRange: '7d' };
  assert.equal(matchesQuery(original, 2, '7d'), false);
  assert.equal(matchesQuery(original, 1, '30d'), false);
  assert.equal(matchesQuery(original, 1, '7d'), true);
  assert.notEqual(analyticsUrl(1, '7d'), analyticsUrl(2, '7d'));
  assert.notEqual(analyticsUrl(1, '7d'), analyticsUrl(1, '30d'));
});

test('every historical report uses the same custom end date; realtime contains no dates', () => {
  const query = { ...parseDateRange('custom-2025-06-01-2025-06-07') };
  for (const spec of Object.values(REPORTS)) assert.deepEqual(buildReportRequest(spec, query).dateRanges, [{ startDate: '2025-06-01', endDate: '2025-06-07' }]);
  const request = buildReportRequest(REPORTS.devices, parseDateRange('realtime'));
  assert.equal(request.dateRanges, undefined);
  assert.deepEqual(request.minuteRanges, [{ startMinutesAgo: 29, endMinutesAgo: 0 }]);
});

test('card contracts have correct referrer fields, GA key events, and search filters', () => {
  assert.deepEqual(REPORTS.referrers.parse([row(['google'], [12])]), { referrers: [{ referrer: 'google', count: 12 }] });
  assert.deepEqual(REPORTS.osVersions.parse([row(['Windows 11'], [9])]), { osVersions: [{ version: 'Windows 11', users: 9 }] });
  assert.deepEqual(REPORTS.siteSearch.parse([row(['shoes'], [4])]), { searchTerms: [{ term: 'shoes', count: 4 }] });
  assert.equal(REPORTS.siteSearch.dimensionFilter.filter.stringFilter.value, 'view_search_results');
  assert.deepEqual(REPORTS.conversions.metrics, ['keyEvents']);
  assert.deepEqual(CARD_REPORTS.socialMedia, ['socialMedia']);
  assert.deepEqual(REPORTS.socialMedia.dimensionFilter.filter.inListFilter.values, ['Organic Social', 'Paid Social']);
  assert.deepEqual(CARD_REPORTS.sessionQuality, CARD_REPORTS.engagement);
  assert.deepEqual(REPORTS.peakHours.parse([row(['09'], [12])]), { peakHours: [{ hour: '09', sessions: 12 }] });
  assert.deepEqual(REPORTS.busiestDays.parse([row(['0'], [5]), row(['1'], [9])]), {
    busiestDays: [{ day: 'Sunday', value: 5 }, { day: 'Monday', value: 9 }],
  });
});

test('cache separates sites, GA property changes, mode, reports, date endpoints and geographic filters', () => {
  const key = cacheKey(property, historical, 'devices');
  for (const other of [
    cacheKey({ ...property, id: 91 }, historical, 'devices'),
    cacheKey({ ...property, propertyId: 'other' }, historical, 'devices'),
    cacheKey(property, { ...historical, mode: 'realtime' }, 'devices'),
    cacheKey(property, { ...historical, endDate: '2025-01-01' }, 'devices'),
    cacheKey(property, historical, 'browsers'),
    cacheKey(property, historical, 'devices', { country: 'Jordan' }),
  ]) assert.notEqual(key, other);
  assert.equal(cacheTTL(parseDateRange('realtime')), 10_000);
  assert.equal(cacheTTL(historical), 60_000);
});

test('single-flight cache shares concurrent work, expires, bypasses on refresh and stays bounded', async () => {
  let now = 0, calls = 0;
  const cache = new ReportCache(2, () => now);
  const loader = async () => ++calls;
  const results = await Promise.all([cache.load('a', 10, loader), cache.load('a', 10, loader)]);
  assert.equal(calls, 1);
  assert.equal(results[0].value, results[1].value);
  assert.equal((await cache.load('a', 10, loader)).cache, 'HIT');
  assert.equal((await cache.load('a', 10, loader, true)).value, 2);
  now = 11;
  assert.equal((await cache.load('a', 10, loader)).value, 3);
  await cache.load('b', 10, loader);
  await cache.load('c', 10, loader);
  assert.equal(cache.entries.size, 2);
  assert.equal(cache.entries.has('a'), false);
});

test('failed reports are never cached as empty success and retries recover', async () => {
  const cache = new ReportCache();
  await assert.rejects(cache.load('a', 1000, async () => { throw new Error('upstream failed'); }));
  assert.equal(cache.inFlight.size, 0);
  assert.equal(cache.entries.size, 0);
  assert.equal((await cache.load('a', 1000, async () => 7)).value, 7);
});

test('limiter bounds concurrent work, aborts queued work and recovers from task failures', async () => {
  const limiter = new RequestLimiter(2);
  let running = 0, peak = 0;
  await Promise.all(Array.from({ length: 12 }, () => limiter.run(async () => {
    running++; peak = Math.max(peak, running);
    await new Promise((resolve) => setTimeout(resolve, 2));
    running--;
  })));
  assert.equal(peak, 2);
  assert.equal(limiter.active, 0);
  const single = new RequestLimiter(1);
  let release;
  const first = single.run(() => new Promise((resolve) => { release = resolve; }));
  const controller = new AbortController();
  const queued = single.run(async () => assert.fail('aborted task ran'), controller.signal);
  controller.abort();
  await assert.rejects(queued);
  release(); await first;
  await assert.rejects(single.run(async () => { throw new Error('failed'); }));
  assert.equal(await single.run(async () => 42), 42);
});

test('core uses dedicated user totals, keeps unknown geography, and does not sum location users', async () => {
  const requests = [];
  const execute = async (_property, _query, spec) => {
    requests.push(spec);
    return spec.dimensions.length ? { rows: [row(['Jordan'], [80]), row(['United States'], [90]), row(['(not set)'], [5])] }
      : { rows: [row([], [100, 200, 300, 120])], metadata: { timeZone: 'Asia/Amman' } };
  };
  const result = await loadCore(property, { ...historical, refresh: true }, execute);
  assert.equal(requests.length, 2);
  assert.equal(result.totalVisitors, 100);
  assert.equal(result.totalUsers, 120);
  assert.equal(result.totalSessions, 200);
  assert.equal(result.totalPageViews, 300);
  assert.equal(result.unmappedLocations, 1);
  assert.equal(result.points[2].value, 5);
  assert.equal(result.points[2].lat, null);
  assert.equal(result.points[0].source, 'country-centroid');
});

test('realtime totals do not fabricate sessions and unsupported cards make no upstream call', async () => {
  const query = { ...parseDateRange('realtime'), dateRange: 'realtime', refresh: true };
  const result = await loadCore(property, query, async (_p, _q, spec) => ({ rows: spec.dimensions.length ? [] : [row([], [7, 25])] }));
  assert.equal(result.totalVisitors, 7);
  assert.equal(result.totalPageViews, 25);
  assert.equal(result.totalSessions, null);
  assert.equal(result.totalUsers, null);
  const execute = async () => assert.fail('unsupported report called Google');
  assert.equal((await loadReport(property, query, 'browsers', null, execute)).status, 'unsupported');
  assert.equal((await loadReport(property, historical, 'exitPages', null, execute)).status, 'unsupported');
  await assert.rejects(loadReport(property, historical, 'constructor', null, execute));
});

test('one optional report failing does not erase the successful core', async () => {
  await assert.rejects(loadReport(property, historical, 'devices', null, async () => { throw new Error('quota'); }));
  const result = await loadCore(property, historical, async () => assert.fail('core was unnecessarily fetched'));
  assert.equal(result.status, 'ready');
  assert.equal(result.totalVisitors, 100);
  assert.equal(reportCache.stats().inFlight, 0);
});

test('quota, privacy, sampling and truncation metadata is visible and errors do not expose credentials', () => {
  assert.equal(reportWarnings({ metadata: { subjectToThresholding: true, dataLossFromOtherRow: true, samplingMetadatas: [{}] }, rowCount: 20, rows: [{}] }).length, 4);
  assert.equal(publicError({ status: 429 }).status, 429);
  assert.equal(publicError({ response: { status: 403 }, message: 'private key' }).message.includes('private key'), false);
  assert.equal(publicError({ name: 'TimeoutError' }).status, 504);
});

test('fetcher rejects HTTP failures, error JSON and invalid JSON rather than displaying zero users', async () => {
  const original = globalThis.fetch;
  try {
    for (const response of [new Response(JSON.stringify({ error: 'Denied' }), { status: 403 }), new Response('unavailable', { status: 502 }), new Response(JSON.stringify({ error: 'Failed' }))]) {
      globalThis.fetch = async () => response;
      await assert.rejects(fetchAnalytics('http://fixture'));
    }
    globalThis.fetch = async () => new Response(JSON.stringify({ totalVisitors: 0 }));
    assert.deepEqual(await fetchAnalytics('http://fixture'), { totalVisitors: 0 });
  } finally { globalThis.fetch = original; }
});

test('property discovery supports gaps without serializing service-account credentials', () => {
  const keys = ['GA_PROPERTY_901_ID', 'GA_PROPERTY_901_CLIENT_EMAIL', 'GA_PROPERTY_901_PRIVATE_KEY', 'GA_PROPERTY_903_ID', 'GA_PROPERTY_903_CLIENT_EMAIL', 'GA_PROPERTY_903_PRIVATE_KEY'];
  const previous = keys.map((key) => process.env[key]);
  try {
    keys.forEach((key) => { process.env[key] = key.endsWith('_ID') ? '123' : 'fixture'; });
    assert.ok(getAvailableProperties().some((p) => p.id === 903));
    assert.equal(getPropertyById('903junk'), undefined);
    const publicProperty = getPropertyList().find((p) => p.id === 903);
    assert.equal(publicProperty.clientEmail, undefined);
    assert.equal(publicProperty.privateKey, undefined);
  } finally { keys.forEach((key, index) => { if (previous[index] === undefined) delete process.env[key]; else process.env[key] = previous[index]; }); }
});
