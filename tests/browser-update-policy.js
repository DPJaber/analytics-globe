// Verify realtime starts only supported visible requests; no external writes.
(async () => {
  const originalFetch = window.fetch;
  const originalUrl = window.location.href;
  const requests = [];
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  window.fetch = async (input, options) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.origin);
    if (url.pathname === '/api/visitors' && url.searchParams.get('dateRange') === 'realtime') requests.push(url.searchParams.get('report') || 'core');
    return originalFetch(input, options);
  };
  try {
    const url = new URL(location.href);
    url.searchParams.set('range', 'realtime');
    history.pushState({}, '', url);
    await pause(2000);
    if (!requests.includes('core') || !requests.includes('devices')) throw new Error('Supported realtime data did not load.');
    if (requests.some((report) => !['core', 'devices'].includes(report))) throw new Error(`Unsupported realtime request: ${requests.join(', ')}`);
    if (document.body.innerText.includes('Loading report')) throw new Error('An unsupported report is stuck loading.');
    return { passed: true, requestedReports: [...new Set(requests)], scenarios: ['no historical-only realtime requests', 'immediate unsupported state'] };
  } finally {
    window.fetch = originalFetch;
    history.replaceState({}, '', originalUrl);
  }
})()
