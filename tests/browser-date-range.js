// Run in a browser session on the dashboard using agent-browser eval --stdin.
(async () => {
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const until = async (check) => {
    for (let i = 0; i < 100; i++) { const result = check(); if (result) return result; await pause(50); }
    throw new Error('Date dialog did not become ready.');
  };
  document.querySelector('button[aria-label="Change date range"]').click();
  const custom = await until(() => [...document.querySelectorAll('button')].find((button) => button.textContent.includes('Custom Range')));
  custom.click();
  await until(() => document.getElementById('analytics-start-date'));
  const setValue = (id, value) => {
    const input = document.getElementById(id);
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };
  setValue('analytics-start-date', '2026-09-01');
  setValue('analytics-end-date', '2026-09-07');
  await pause(100);
  const apply = [...document.querySelectorAll('button')].find((button) => button.textContent.includes('Apply Custom Range'));
  if (apply.disabled) throw new Error('A valid custom range did not enable Apply.');
  apply.click();
  await pause(400);
  const params = new URL(window.location.href).searchParams;
  if (params.get('range') !== 'custom-2026-09-01-2026-09-07') throw new Error('Custom date selection was not applied to the URL.');
  if (params.get('property') !== '1') throw new Error('Custom date selection lost the property.');
  return { passed: true, range: params.get('range'), property: params.get('property') };
})()
