'use client';

import { useAnalyticsQuery } from '@/hooks/useAnalyticsQuery';
import { CARD_TYPES } from '@/lib/cardTypes';
import { CARD_REPORTS, REPORTS } from '@/lib/analytics/reports';
import InfoTooltip from '@/components/ui/info-tooltip';

export default function AnalyticsReportCard({ cardType, propertyId, dateRange, render }) {
  const reports = CARD_REPORTS[cardType] || [];
  const first = useAnalyticsQuery(propertyId, dateRange, reports[0], Boolean(reports[0]));
  const second = useAnalyticsQuery(propertyId, dateRange, reports[1], Boolean(reports[1]));
  const results = reports.length > 1 ? [first, second] : [first];
  const failure = results.find((result) => result.error && !result.data);
  const unavailable = results.find((result) => result.data?.status === 'unsupported');
  const loading = results.some((result) => !result.data && !result.error);
  const warnings = [...new Set(results.flatMap((result) => result.data?.warnings || []))];
  const title = CARD_TYPES[cardType]?.name || cardType;
  const retry = () => Promise.allSettled(results.map((result) => result.retry()));
  const refreshing = results.some((result) => result.isValidating);
  const metrics = reports.flatMap((report) => REPORTS[report]?.metrics || []);
  const help = [
    metrics.includes('activeUsers') ? 'Active users by category. A user can belong to multiple categories; percentages describe displayed rows, not a unique global total.' : null,
    metrics.length === 1 && metrics[0] === 'sessions' ? 'Sessions by category. Percentages describe the rows displayed in this report.' : null,
    ...warnings,
    results.some((result) => result.error && result.data) ? 'Refresh failed. This is the last successful result for the same site and period. Use Refresh data to retry.' : null,
  ].filter(Boolean).join(' ');
  return <div className="relative h-full min-h-0 w-full">
    {(failure || unavailable || loading) ? <div className="neon-accent-card flex h-full min-h-0 flex-col overflow-hidden">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-cyan-200">{title}</h2>
      {failure ? <div role="alert" className="mt-3 min-h-0 overflow-y-auto custom-scrollbar">
        <p className="text-sm text-red-300">{failure.error.message}</p>
        <button disabled={refreshing} onClick={retry} className="mt-3 rounded-lg border border-cyan-400/50 px-3 py-1 text-sm text-cyan-200">Retry report</button>
      </div> : unavailable ? <>
        <p className="mt-3 text-sm text-slate-400">Report unavailable</p>
        <InfoTooltip label={`Why ${title} is unavailable`} text={unavailable.data.message} className="absolute bottom-3 right-3" />
      </> : <p className="mt-3 text-sm text-cyan-200" role="status">Loading report…</p>}
    </div> : <>
      {render(Object.assign({}, ...results.map((result) => result.data)))}
      {help && <InfoTooltip label={`About ${title}${warnings.length || results.some((result) => result.error) ? ' — data notice' : ''}`} text={help} className={`absolute bottom-3 right-3 z-10 ${warnings.length || results.some((result) => result.error) ? 'border-amber-400/60 text-amber-300' : ''}`} />}
      {results.some((result) => result.error) && <span role="status" className="sr-only">Refresh failed. Showing the last successful result.</span>}
    </>}
  </div>;
}
