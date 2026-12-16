const dimension = (row, index = 0) => row.dimensionValues?.[index]?.value || '(not set)';
export const metric = (row, index = 0) => {
  const value = Number(row?.metricValues?.[index]?.value || 0);
  return Number.isFinite(value) ? value : 0;
};
const list = (field, dimensionName, valueName = 'value', metricName = 'activeUsers', limit = 10, realtime = false) => ({
  dimensions: [dimensionName], metrics: [metricName], limit, realtime,
  parse: (rows) => {
    const nameKey = { landingPages: 'path', osVersions: 'version', deviceModels: 'model',
      conversions: 'eventName', interests: 'interest', topProducts: 'productName' }[field] || 'name';
    return { [field]: rows.map((row) => ({ [nameKey]: dimension(row), [valueName]: metric(row) })) };
  },
});
const exactFilter = (fieldName, value) => ({ filter: { fieldName, stringFilter: { matchType: 'EXACT', value } } });

export const REPORTS = {
  devices: list('devices', 'deviceCategory', 'value', 'activeUsers', 10, true),
  browsers: list('browsers', 'browser'),
  operatingSystems: list('operatingSystems', 'operatingSystem'),
  languages: list('languages', 'language'),
  deviceBrands: list('deviceBrands', 'mobileDeviceBranding'),
  screenResolutions: list('screenResolutions', 'screenResolution'),
  continents: list('continents', 'continent'),
  topEvents: list('topEvents', 'eventName', 'count', 'eventCount', 20, true),
  landingPages: list('landingPages', 'landingPagePlusQueryString', 'sessions', 'sessions'),
  campaigns: list('campaigns', 'sessionCampaignName', 'sessions', 'sessions'),
  trafficChannels: list('trafficChannels', 'sessionDefaultChannelGroup', 'sessions', 'sessions', 15),
  osVersions: list('osVersions', 'operatingSystemWithVersion', 'users'),
  deviceModels: list('deviceModels', 'mobileDeviceModel', 'users'),
  conversions: list('conversions', 'eventName', 'count', 'keyEvents', 10, true),
  interests: list('interests', 'brandingInterest', 'users'),
  topProducts: list('topProducts', 'itemName', 'views', 'itemsViewed'),
  referrers: {
    dimensions: ['sessionSource'], metrics: ['sessions'], limit: 15,
    parse: (rows) => ({ referrers: rows.map((row) => ({ referrer: dimension(row), count: metric(row) })) }),
  },
  socialMedia: {
    dimensions: ['sessionSource'], metrics: ['sessions'], limit: 15,
    dimensionFilter: { filter: { fieldName: 'sessionDefaultChannelGroup', inListFilter: { values: ['Organic Social', 'Paid Social'] } } },
    parse: (rows) => ({ referrers: rows.map((row) => ({ referrer: dimension(row), count: metric(row) })) }),
  },
  organicSearch: {
    dimensions: [], metrics: ['sessions'], limit: 1,
    dimensionFilter: exactFilter('sessionDefaultChannelGroup', 'Organic Search'),
    parse: (rows) => ({ organicSearchSessions: metric(rows[0]) }),
  },
  peakHours: {
    dimensions: ['hour'], metrics: ['sessions'], limit: 24, orderDimension: 'hour',
    parse: (rows) => ({ peakHours: rows.map((row) => ({ hour: dimension(row), sessions: metric(row) })) }),
  },
  busiestDays: {
    dimensions: ['dayOfWeek'], metrics: ['sessions'], limit: 7, orderDimension: 'dayOfWeek',
    parse: (rows) => ({ busiestDays: rows.map((row) => ({
      day: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][Number(dimension(row))] || dimension(row),
      value: metric(row),
    })) }),
  },
  newVsReturning: {
    dimensions: ['newVsReturning'], metrics: ['activeUsers'], limit: 10,
    parse: (rows) => ({ newVsReturning: {
      new: rows.filter((row) => dimension(row) === 'new').reduce((sum, row) => sum + metric(row), 0),
      returning: rows.filter((row) => dimension(row) === 'returning').reduce((sum, row) => sum + metric(row), 0),
    } }),
  },
  topPages: {
    dimensions: ['pagePath', 'pageTitle'], metrics: ['screenPageViews'], limit: 10,
    parse: (rows) => ({ topPages: rows.map((row) => ({ path: dimension(row), title: dimension(row, 1), views: metric(row) })) }),
  },
  engagement: {
    dimensions: [], metrics: ['engagementRate', 'bounceRate', 'averageSessionDuration'], limit: 1,
    parse: (rows) => ({ engagementMetrics: {
      engagementRate: Math.round(metric(rows[0], 0) * 1000) / 10,
      bounceRate: Math.round(metric(rows[0], 1) * 1000) / 10,
      avgDuration: metric(rows[0], 2),
    } }),
  },
  age: {
    dimensions: ['userAgeBracket'], metrics: ['activeUsers'], limit: 10,
    parse: (rows) => ({ userAgeBrackets: rows.map((row) => ({ age: dimension(row), users: metric(row) })) }),
  },
  gender: {
    dimensions: ['userGender'], metrics: ['activeUsers'], limit: 10,
    parse: (rows) => ({ userGender: rows.map((row) => ({ gender: dimension(row), users: metric(row) })) }),
  },
  referralPaths: {
    dimensions: ['pageReferrer'], metrics: ['sessions'], limit: 10,
    dimensionFilter: exactFilter('sessionDefaultChannelGroup', 'Referral'),
    parse: (rows) => ({ referralPaths: rows.map((row) => ({ path: dimension(row), sessions: metric(row) })) }),
  },
  errorLogs: {
    dimensions: ['eventName'], metrics: ['eventCount'], limit: 10,
    dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: ['exception', 'error', 'javascript_error'] } } },
    parse: (rows) => ({ errorLogs: rows.map((row) => ({ errorName: dimension(row), count: metric(row) })) }),
  },
  siteSearch: {
    dimensions: ['searchTerm'], metrics: ['eventCount'], limit: 10,
    dimensionFilter: exactFilter('eventName', 'view_search_results'),
    parse: (rows) => ({ searchTerms: rows.map((row) => ({ term: dimension(row), count: metric(row) })) }),
  },
};

// These require a different data source or a property-specific registered dimension.
export const UNAVAILABLE_REPORTS = {
  exitPages: 'GA4 Data API does not expose an exits metric. Exit analysis requires a BigQuery export.',
  scrollDepth: 'Scroll events do not measure average scroll depth. A custom depth measurement is required.',
};

export const CARD_REPORTS = {
  devices: ['devices'], browsers: ['browsers'], operatingSystems: ['operatingSystems'], referrers: ['referrers'],
  languages: ['languages'], newVsReturning: ['newVsReturning'], userLoyalty: ['newVsReturning'],
  deviceBrands: ['deviceBrands'], peakHours: ['peakHours'], busiestDays: ['busiestDays'], topPages: ['topPages'],
  screenResolutions: ['screenResolutions'], engagement: ['engagement'], sessionQuality: ['engagement'],
  continents: ['continents'], topEvents: ['topEvents'], landingPages: ['landingPages'], exitPages: ['exitPages'],
  siteSearch: ['siteSearch'], scrollDepth: ['scrollDepth'], campaigns: ['campaigns'], socialMedia: ['socialMedia'],
  trafficChannels: ['trafficChannels'],
  referralPaths: ['referralPaths'], interests: ['interests'], demographics: ['age', 'gender'], errorLogs: ['errorLogs'],
  deviceModels: ['deviceModels'], osVersions: ['osVersions'], conversions: ['conversions'], topProducts: ['topProducts'],
};

export function buildReportRequest(spec, query, dimensionFilter) {
  const filters = [spec.dimensionFilter, dimensionFilter].filter(Boolean);
  return {
    dimensions: spec.dimensions.map((name) => ({ name })),
    metrics: spec.metrics.map((name) => ({ name })),
    ...(query.mode === 'realtime'
      ? { minuteRanges: [{ startMinutesAgo: 29, endMinutesAgo: 0 }] }
      : { dateRanges: [{ startDate: query.startDate, endDate: query.endDate }] }),
    limit: spec.limit || 300,
    orderBys: spec.orderDimension
      ? [{ dimension: { dimensionName: spec.orderDimension }, desc: false }]
      : [{ metric: { metricName: spec.metrics[0] }, desc: true }],
    ...(filters.length ? { dimensionFilter: filters.length === 1 ? filters[0] : { andGroup: { expressions: filters } } } : {}),
    returnPropertyQuota: true,
  };
}
