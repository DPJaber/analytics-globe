// Exercises real remove/add/report-loading paths in an isolated browser session.
// Restores the session's original saved layout; no server/Google data is changed.
(async () => {
  const storageKey = 'analytics_globe_card_layout_v3';
  const originalLayout = localStorage.getItem(storageKey);
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const until = async (check) => {
    for (let i = 0; i < 100; i++) { const result = check(); if (result) return result; await pause(100); }
    throw new Error('Card update timed out.');
  };
  const replace = async (from, name, to) => {
    const slot = document.querySelector(`[data-card-slot="${from}"]`);
    const column = slot.closest('[data-card-column]');
    slot.querySelector('button[aria-label="Remove card"]').click();
    const empty = await until(() => column.querySelector('[data-card-slot="empty"]'));
    empty.querySelector('button[aria-label="Add card"]').click();
    const option = await until(() => [...document.querySelectorAll('[role="dialog"] button')].find((button) => button.textContent.includes(name)));
    option.click();
    return until(() => document.querySelector(`[data-card-slot="${to}"]`));
  };
  try {
    const hours = await replace('browsers', 'Peak Hours', 'peakHours');
    await until(() => hours.querySelectorAll('[tabindex="0"]').length === 24);
    assert([...hours.querySelectorAll('[style]')].some((bar) => /height: (?!0%)[\d.]+%/.test(bar.getAttribute('style'))), 'Real hourly sessions do not render bars.');
    assert(!hours.innerHTML.includes('NaN'), 'Hourly chart contains NaN.');
    const days = await replace('operatingSystems', 'Busiest Days', 'busiestDays');
    await until(() => days.querySelectorAll('[tabindex="0"]').length === 7);
    assert([...days.querySelectorAll('[style]')].some((bar) => /height: (?!0%)[\d.]+%/.test(bar.getAttribute('style'))), 'Google day numbers do not render weekly values.');
    const channels = await replace('referrers', 'Traffic Channels', 'trafficChannels');
    await until(() => channels.textContent.includes('Organic Search'));
    const social = await replace('devices', 'Social Media', 'socialMedia');
    await until(() => !social.textContent.includes('Loading report'));
    assert(!social.textContent.includes('could not load'), 'Social channel report failed.');
    const heights = [...document.querySelectorAll('[data-card-slot]')].map((slot) => slot.getBoundingClientRect().height);
    assert(Math.max(...heights) - Math.min(...heights) < 1, 'Changing card types changes slot heights.');
    return { passed: true, scenarios: ['remove/add preserves slot', 'hourly sessions', 'GA weekday mapping', 'traffic channels', 'social channel report', 'equal heights after card changes'] };
  } finally {
    if (originalLayout === null) localStorage.removeItem(storageKey);
    else localStorage.setItem(storageKey, originalLayout);
  }
})()
