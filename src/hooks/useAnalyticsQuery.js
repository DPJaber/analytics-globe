'use client';

import { useCallback, useMemo, useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import { analyticsUrl, matchesQuery } from '@/lib/analytics/query';
import { fetchAnalytics } from '@/lib/analytics/fetcher';
import { CARD_REPORTS } from '@/lib/analytics/reports';
import { pollingInterval, unavailableReport } from '@/lib/analytics/policy';

const forceFresh = new Set();
const fetchResource = (url) => fetchAnalytics(forceFresh.delete(url) ? `${url}&refresh=1` : url);

export function useAnalyticsQuery(propertyId, dateRange, report = null, enabled = true) {
  const unavailable = enabled ? unavailableReport(report, dateRange) : null;
  const interval = pollingInterval(dateRange);
  const key = enabled && propertyId != null && !unavailable ? analyticsUrl(propertyId, dateRange, report) : null;
  const unsupportedData = useMemo(() => unavailable && propertyId != null ? {
    propertyId, dateRange, report, status: 'unsupported', message: unavailable,
  } : undefined, [unavailable, propertyId, dateRange, report]);
  const result = useSWR(key, fetchResource, {
    keepPreviousData: false,
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    refreshInterval: key ? interval : 0,
    refreshWhenHidden: false,
    refreshWhenOffline: false,
    dedupingInterval: dateRange === 'realtime' ? 2_000 : 5_000,
    focusThrottleInterval: interval,
    errorRetryCount: 2,
    shouldRetryOnError: (error) => ![400, 403, 404, 422].includes(error.status),
  });
  const { mutate: revalidate } = result;
  const retry = useCallback(() => {
    if (!key) return;
    forceFresh.add(key);
    return revalidate();
  }, [key, revalidate]);
  return { ...result, data: unsupportedData || (matchesQuery(result.data, propertyId, dateRange) ? result.data : undefined), retry };
}

export function useRefreshAnalytics(propertyId, dateRange, cardTypes) {
  const { cache, mutate } = useSWRConfig();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const refresh = useCallback(async () => {
    const activeReports = new Set(['organicSearch', ...cardTypes.flatMap((card) => CARD_REPORTS[card] || [])]);
    const keys = [...cache.keys()].filter((key) => {
      if (typeof key !== 'string' || !key.startsWith('/api/visitors?')) return false;
      const params = new URL(key, 'http://localhost').searchParams;
      return params.get('propertyId') === String(propertyId) && params.get('dateRange') === dateRange &&
        (params.get('scope') === 'core' || activeReports.has(params.get('report')));
    });
    setIsRefreshing(true);
    try {
      // Mark the next fetch as a server-cache bypass; normal SWR revalidation
      // retains the same-query data and publishes failures to each card.
      keys.forEach((key) => forceFresh.add(key));
      return await Promise.allSettled(keys.map((key) => mutate(key)));
    } finally { setIsRefreshing(false); }
  }, [cache, mutate, propertyId, dateRange, cardTypes]);
  return { refresh, isRefreshing };
}
