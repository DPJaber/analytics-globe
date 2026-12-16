// src/components/map/utils.js

export function simpleHashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function createSeededRandom(seed) {
  let state = simpleHashCode(seed) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

export function pickRandom(random, collection) {
  return collection[Math.floor(random() * collection.length)];
}

export function svgToDataUrl(svg) {
  if (typeof window === 'undefined') {
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
  }
  const encoded = window.btoa(unescape(encodeURIComponent(svg)));
  return `data:image/svg+xml;base64,${encoded}`;
}

export const fetcher = (url) => fetch(url).then((res) => res.json());