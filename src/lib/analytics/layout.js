import { CARD_TYPES, DEFAULT_LEFT_CARDS, DEFAULT_RIGHT_CARDS } from '../cardTypes.js';

export function normalizeLayout(input) {
  const defaults = { left: DEFAULT_LEFT_CARDS, right: DEFAULT_RIGHT_CARDS };
  if (!Array.isArray(input?.left) || !Array.isArray(input?.right)) return defaults;
  const seen = new Set(['unifiedControl']);
  const clean = (cards, max) => cards.filter((card) => card !== 'unifiedControl').slice(0, max).map((card) => {
    if (!card || !Object.hasOwn(CARD_TYPES, card) || seen.has(card)) return null;
    seen.add(card);
    return card;
  });
  return { left: ['unifiedControl', ...clean(input.left, 2)], right: clean(input.right, 3) };
}
