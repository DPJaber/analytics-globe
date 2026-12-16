export class QueryError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const PRESETS = { today: 'today', '7d': '6daysAgo', '30d': '29daysAgo', '1y': '364daysAgo', all: '2015-08-14' };

function validDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

export function parseDateRange(range = '7d') {
  if (range === 'realtime') return { mode: 'realtime', startDate: null, endDate: null };
  if (Object.hasOwn(PRESETS, range)) {
    // Relative dates are resolved by GA in the property's timezone, not the server's.
    return { mode: 'historical', startDate: PRESETS[range], endDate: 'today' };
  }
  const match = /^custom-(\d{4}-\d{2}-\d{2})-(\d{4}-\d{2}-\d{2})$/.exec(range);
  if (!match || !validDate(match[1]) || !validDate(match[2]) || match[1] > match[2]) {
    throw new QueryError('Choose a valid date range with the start before the end.');
  }
  return { mode: 'historical', startDate: match[1], endDate: match[2] };
}

export function parseQuery(params) {
  const propertyId = params.get('propertyId') || '1';
  if (!/^[1-9]\d*$/.test(propertyId) || !Number.isSafeInteger(Number(propertyId))) {
    throw new QueryError('Invalid property ID.');
  }
  const dateRange = params.get('dateRange') || '7d';
  const dates = parseDateRange(dateRange);
  const mode = params.get('mode');
  if (mode && mode !== dates.mode) throw new QueryError('Mode does not match the selected date range.');
  const scope = params.get('scope') || 'core';
  if (!['core', 'report'].includes(scope)) throw new QueryError('Invalid report scope.');
  return {
    propertyId: Number(propertyId), dateRange, ...dates, scope,
    report: params.get('report') || null,
    refresh: params.get('refresh') === '1',
  };
}

export function analyticsUrl(propertyId, dateRange, report = null) {
  const params = new URLSearchParams({ propertyId: String(propertyId), dateRange, scope: report ? 'report' : 'core' });
  if (report) params.set('report', report);
  return `/api/visitors?${params}`;
}

export function matchesQuery(data, propertyId, dateRange) {
  return data?.propertyId === propertyId && data?.dateRange === dateRange;
}
