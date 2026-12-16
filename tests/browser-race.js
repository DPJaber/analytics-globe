// Run in an isolated browser session on the dashboard using agent-browser eval --stdin.
// Fixtures only affect this page's fetch; Google and application data are not modified.
(async () => {
  const originalFetch = window.fetch;
  const originalUrl = window.location.href;
  const requests = [];
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const range = 'custom-2026-08-03-2026-08-04';
  window.fetch = async (input, options) => {
    const url = new URL(typeof input === 'string' ? input : input.url, window.location.origin);
    if (url.pathname !== '/api/visitors' || url.searchParams.get('dateRange') !== range) return originalFetch(input, options);
    const propertyId = Number(url.searchParams.get('propertyId'));
    requests.push({ propertyId, refresh: url.searchParams.get('refresh'), scope: url.searchParams.get('scope') });
    await pause(propertyId === 1 ? 1200 : 20);
    const count = propertyId === 1 ? 111 : 222;
    return new Response(JSON.stringify({
      propertyId, dateRange: range, mode: 'historical', status: 'ready',
      updatedAt: new Date().toISOString(), timeZone: 'Asia/Amman',
      totalVisitors: count, totalSessions: count, totalPageViews: count, points: [],
      organicSearchSessions: 0, warnings: [],
      devices: [{ name: 'Desktop', value: count }],
      browsers: [{ name: 'Fixture browser', value: count }],
      operatingSystems: [{ name: 'Fixture OS', value: count }],
      referrers: [{ referrer: 'fixture.example', count }],
    }), { headers: { 'Content-Type': 'application/json' } });
  };
  const select = (propertyId) => {
    const url = new URL(window.location.href);
    url.searchParams.set('property', String(propertyId));
    url.searchParams.set('range', range);
    window.history.pushState({}, '', url);
  };
  try {
    select(1);
    await pause(150);
    select(2);
    await pause(1600);
    const text = document.body.innerText;
    assert(requests.some((request) => request.propertyId === 1), 'Slow first-site request did not start.');
    assert(text.includes('222') && !text.includes('111'), 'A slow previous-site response replaced the current site.');
    assert(window.location.search.includes('property=2'), 'Site selection drifted from the URL.');
    document.querySelector('button[aria-label="Refresh data"]').click();
    await pause(300);
    assert(requests.some((request) => request.propertyId === 2 && request.refresh === '1'), 'Refresh did not bypass the server cache.');
    window.history.back();
    await pause(350);
    assert(window.location.search.includes('property=1'), 'Back did not restore the selected site.');
    assert(document.body.innerText.includes('111') && !document.body.innerText.includes('222'), 'Back did not restore the matching report data.');
    return { passed: true, scenarios: ['slow previous-site response', 'refresh cache bypass', 'Back restores selection and data'] };
  } finally {
    window.fetch = originalFetch;
    window.history.replaceState({}, '', originalUrl);
  }
})()
