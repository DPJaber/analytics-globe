// Run with agent-browser eval --stdin at each viewport; this changes no server data.
(async () => {
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const columns = [...document.querySelectorAll('[data-card-column]')];
  assert(columns.length === 2, 'Both card columns must be present.');
  assert(document.documentElement.scrollWidth <= innerWidth + 1, 'Page overflows horizontally.');
  assert(document.documentElement.scrollHeight <= innerHeight + 1, 'Starfield/dashboard overflows vertically.');
  const heights = [];
  for (const column of columns) {
    assert(column.scrollHeight <= column.clientHeight + 1, `${column.dataset.cardColumn} column overflows vertically.`);
    const cards = [...column.querySelectorAll('[data-card-slot]')];
    assert(cards.length === 3, 'Each column must reserve three equal slots.');
    for (const card of cards) {
      const bounds = card.getBoundingClientRect();
      heights.push(bounds.height);
      assert(bounds.top >= 0 && bounds.bottom <= innerHeight + 1, 'A card leaves the viewport.');
      const content = card.querySelector('.neon-accent-card');
      if (content) assert(Math.abs(content.getBoundingClientRect().height - bounds.height) < 1, `${card.dataset.cardSlot} does not fill its slot.`);
    }
  }
  assert(Math.max(...heights) - Math.min(...heights) < 1, 'Card heights differ.');
  const label = document.querySelector('[data-card-slot="unifiedControl"] span[tabindex]');
  assert(label, 'Active-user tooltip trigger is missing.');
  label.focus();
  await pause(400);
  const tooltip = document.querySelector('[role="tooltip"]');
  assert(tooltip?.textContent.includes('dedicated total'), 'Metric help is not accessible on focus.');
  const bubble = tooltip.closest('[data-radix-popper-content-wrapper]').getBoundingClientRect();
  assert(bubble.left >= 0 && bubble.right <= innerWidth + 1, 'Tooltip overflows horizontally.');
  assert(bubble.top >= 0 && bubble.bottom <= innerHeight + 1, 'Tooltip overflows vertically.');
  label.blur();
  await pause(200);
  if (innerWidth < 768) {
    for (const column of columns) {
      const first = column.querySelector('[data-card-slot]');
      column.scrollTo({ left: first.clientWidth + 16, behavior: 'instant' });
      await pause(100);
      const second = column.querySelectorAll('[data-card-slot]')[1].getBoundingClientRect();
      assert(second.left >= 0 && second.right <= innerWidth + 1, 'Swipe does not reveal the next complete card.');
      column.scrollTo({ left: 0, behavior: 'instant' });
    }
  }
  return { passed: true, viewport: [innerWidth, innerHeight], equalHeight: Math.round(heights[0]), scenarios: ['equal slots', 'no page/column overflow', 'portalled keyboard help', ...(innerWidth < 768 ? ['swipe between cards'] : [])] };
})()
