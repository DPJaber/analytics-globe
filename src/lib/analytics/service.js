import { analyticsdata, auth as googleAuth } from 'googleapis/build/src/apis/analyticsdata/index.js';
import { reportCache, cacheKey, cacheTTL, RequestLimiter } from './cache.js';
import { REPORTS, buildReportRequest, metric } from './reports.js';
import { unavailableReport } from './policy.js';
import { mapCountries } from './locations.js';
import { QueryError } from './query.js';

const clients = new Map();
const limiter = new RequestLimiter(6, 100);
const propertyLimiters = new Map();

function clientFor(property) {
  const key = JSON.stringify([property.propertyId, property.clientEmail, property.privateKey]);
  if (!clients.has(key)) {
    const auth = new googleAuth.JWT({
      email: property.clientEmail, key: property.privateKey.replace(/\\n/g, '\n'),
      scopes: ['https://www.googleapis.com/auth/analytics.readonly'],
    });
    if (clients.size >= 50) clients.delete(clients.keys().next().value);
    clients.set(key, analyticsdata({ version: 'v1beta', auth }));
  }
  return clients.get(key);
}

function limiterFor(property) {
  if (!propertyLimiters.has(property.propertyId)) propertyLimiters.set(property.propertyId, new RequestLimiter(3));
  return propertyLimiters.get(property.propertyId);
}

export function reportWarnings(data) {
  const metadata = data.metadata || {};
  const warnings = [];
  if (metadata.subjectToThresholding) warnings.push('Google may withhold rows to protect user privacy.');
  if (metadata.dataLossFromOtherRow) warnings.push('Google grouped some high-cardinality values into an other row.');
  if (metadata.samplingMetadatas?.length) warnings.push('Google returned sampled data.');
  if ((data.rowCount || 0) > (data.rows?.length || 0)) warnings.push('Showing the highest-ranked rows; this report is limited.');
  return warnings;
}

async function runReport(property, query, spec, dimensionFilter) {
  const signal = AbortSignal.timeout(25_000);
  return limiterFor(property).run(() => limiter.run(async () => {
    const client = clientFor(property);
    const method = query.mode === 'realtime' ? 'runRealtimeReport' : 'runReport';
    const response = await client.properties[method]({
      property: `properties/${property.propertyId}`,
      requestBody: buildReportRequest(spec, query, dimensionFilter),
    }, { timeout: 15_000, retry: false, signal });
    return response.data;
  }, signal), signal);
}

const identity = (property, query) => ({
  propertyId: property.id, propertyName: property.name, dateRange: query.dateRange,
  mode: query.mode, startDate: query.startDate, endDate: query.endDate,
});

export async function loadReport(property, query, report, dimensionFilter = null, execute = runReport) {
  const unavailable = unavailableReport(report, query.mode === 'realtime' ? 'realtime' : query.dateRange);
  if (unavailable) return {
    ...identity(property, query), status: 'unsupported', message: unavailable, report, cache: 'BYPASS',
  };
  const spec = Object.hasOwn(REPORTS, report) ? REPORTS[report] : null;
  if (!spec) throw new QueryError('Unknown analytics report.');
  const { value, cache } = await reportCache.load(cacheKey(property, query, report, dimensionFilter), cacheTTL(query), async () => {
    const response = await execute(property, query, spec, dimensionFilter);
    return {
      ...identity(property, query), ...spec.parse(response.rows || []), status: 'ready', report,
      updatedAt: new Date().toISOString(), timeZone: response.metadata?.timeZone || null,
      warnings: reportWarnings(response), rowCount: response.rowCount || 0,
    };
  }, query.refresh);
  return { ...value, cache };
}

export async function loadCore(property, query, execute = runReport) {
  const { value, cache } = await reportCache.load(cacheKey(property, query, 'core'), cacheTTL(query), async () => {
    const summarySpec = {
      dimensions: [], limit: 1,
      metrics: query.mode === 'realtime' ? ['activeUsers', 'screenPageViews'] : ['activeUsers', 'sessions', 'screenPageViews', 'totalUsers'],
    };
    const locationsSpec = { dimensions: ['country'], metrics: ['activeUsers'], limit: 300 };
    const [summary, locations] = await Promise.all([
      execute(property, query, summarySpec), execute(property, query, locationsSpec),
    ]);
    const row = summary.rows?.[0];
    const points = mapCountries(locations.rows || []);
    return {
      ...identity(property, query), points, updatedAt: new Date().toISOString(), status: 'ready',
      totalVisitors: metric(row), totalSessions: query.mode === 'realtime' ? null : metric(row, 1),
      totalPageViews: metric(row, query.mode === 'realtime' ? 1 : 2),
      totalUsers: query.mode === 'realtime' ? null : metric(row, 3),
      timeZone: summary.metadata?.timeZone || locations.metadata?.timeZone || null,
      warnings: [...new Set([...reportWarnings(summary), ...reportWarnings(locations)])],
      unmappedLocations: points.filter((point) => point.lat === null).length,
      locationPrecision: 'country', usingDemoData: false,
    };
  }, query.refresh);
  return { ...value, cache };
}

export function publicError(error) {
  if (error instanceof QueryError) return { status: error.status, message: error.message };
  const status = Number(error.response?.status || error.status || error.code);
  if (status === 429) return { status: 429, message: 'Google Analytics quota is busy. Please retry shortly.' };
  if (status === 401 || status === 403) return { status: 403, message: 'Google Analytics access was denied. Check this property’s service account access and Data API configuration.' };
  if (status === 400) return { status: 422, message: 'Google Analytics cannot provide this report for the selected property. Check its dimensions and tracking configuration.' };
  if (error.name === 'TimeoutError' || error.name === 'AbortError' || ['ETIMEDOUT', 'ECONNABORTED'].includes(error.code)) {
    return { status: 504, message: 'Google Analytics took too long to respond. Please retry.' };
  }
  return { status: 502, message: 'Google Analytics could not load this report. Please retry.' };
}
