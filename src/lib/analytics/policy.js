import { REPORTS, UNAVAILABLE_REPORTS } from './reports.js';

export function unavailableReport(report, dateRange) {
  if (!report) return null;
  if (Object.hasOwn(UNAVAILABLE_REPORTS, report)) return UNAVAILABLE_REPORTS[report];
  if (dateRange === 'realtime' && Object.hasOwn(REPORTS, report) && !REPORTS[report].realtime) {
    return 'This report is not available in realtime. Select a historical date range.';
  }
  return null;
}

// Match polling to server freshness instead of requesting closed periods every minute.
export function pollingInterval(dateRange) {
  if (dateRange === 'realtime') return 15_000;
  return dateRange?.startsWith('custom-') ? 300_000 : 60_000;
}
