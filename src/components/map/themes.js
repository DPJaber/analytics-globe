// src/components/map/themes.js

// Small helpers to produce correct Static Images API preview URLs for Mapbox styles.
const DEFAULT_CENTER = [0, 20]; // [lon, lat] — matches your initial view
const DEFAULT_ZOOM = 1.5;
const DEFAULT_BEARING = 0;
const DEFAULT_PITCH = 0;
const PREVIEW_SIZE = { width: 160, height: 160 }; // crisp inside your 80x80 container (w-20 h-20)

function parseMapboxStyleUri(styleUri) {
  // Expected: mapbox://styles/{username}/{styleId}
  const prefix = "mapbox://styles/";
  if (!styleUri.startsWith(prefix)) return null;
  const rest = styleUri.slice(prefix.length).split("/");
  const username = rest[0];
  const styleId = rest[1];
  if (!username || !styleId) return null;
  return { username, styleId };
}

function buildStaticPreviewUrl(styleUri, opts = {}) {
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  const parsed = parseMapboxStyleUri(styleUri);
  if (!token || !parsed) return null;

  const {
    center = DEFAULT_CENTER,
    zoom = DEFAULT_ZOOM,
    bearing = DEFAULT_BEARING,
    pitch = DEFAULT_PITCH,
    width = PREVIEW_SIZE.width,
    height = PREVIEW_SIZE.height,
    retina = true,
  } = opts;

  const sizeSegment = `${width}x${height}${retina ? "@2x" : ""}`;
  return `https://api.mapbox.com/styles/v1/${parsed.username}/${parsed.styleId}/static/${center[0]},${center[1]},${zoom},${bearing},${pitch}/${sizeSegment}?access_token=${token}`;
}

function withImagePreview(style) {
  // Keep your color preview as a graceful fallback.
  const basePreview = style.preview || {};
  const imageUrl = buildStaticPreviewUrl(style.url);

  return {
    ...style,
    preview: {
      ...basePreview,
      isImage: Boolean(imageUrl),
      ...(imageUrl ? { imageUrl } : {}), // only set imageUrl when we have a token
    },
  };
}

// Base style definitions (colors used if image fallback is needed)
const BASE_STYLES = [
  {
    id: "satellite-streets-v12",
    name: "Satellite Imagery",
    description: "High-resolution satellite and aerial imagery with labels",
    url: "mapbox://styles/mapbox/satellite-streets-v12",
    preview: {
      background: "#0b1221",
      land: "#1f2937",
      water: "#0b1221",
      text: "#f9fafb",
    },
  },
  {
    id: "satellite-v9",
    name: "Pure Satellite",
    description: "Satellite imagery without labels for clean visualization",
    url: "mapbox://styles/mapbox/satellite-v9",
    preview: {
      background: "#0b1221",
      land: "#1f2937",
      water: "#0b1221",
      text: "#f9fafb",
    },
  },
  {
    id: "dark-v11",
    name: "Midnight Commander",
    description: "Dark, elegant style perfect for data visualization",
    url: "mapbox://styles/mapbox/dark-v11",
    preview: {
      background: "#111827",
      land: "#1f2937",
      water: "#374151",
      text: "#f9fafb",
    },
  },
  {
    id: "navigation-night-v1",
    name: "Navigation Night",
    description: "Optimized dark theme for navigation and readability",
    url: "mapbox://styles/mapbox/navigation-night-v1",
    preview: {
      background: "#0a0e27",
      land: "#1a1f3a",
      water: "#0f1433",
      text: "#ffffff",
    },
  },
  {
    id: "streets-v12",
    name: "Classic Streets",
    description: "Traditional, clean street map with comprehensive labels",
    url: "mapbox://styles/mapbox/streets-v12",
    preview: {
      background: "#f9fafb",
      land: "#e5e7eb",
      water: "#a5f3fc",
      text: "#111827",
    },
  },
  {
    id: "light-v11",
    name: "Light & Clean",
    description: "Bright minimalist style for modern interfaces",
    url: "mapbox://styles/mapbox/light-v11",
    preview: {
      background: "#f3f4f6",
      land: "#ffffff",
      water: "#dbeafe",
      text: "#374151",
    },
  },
  {
    id: "navigation-day-v1",
    name: "Navigation Day",
    description: "Optimized light theme for navigation with clear roads",
    url: "mapbox://styles/mapbox/navigation-day-v1",
    preview: {
      background: "#ffffff",
      land: "#f5f5f5",
      water: "#c2e8ff",
      text: "#000000",
    },
  },
  {
    id: "outdoors-v12",
    name: "Outdoor Explorer",
    description: "Terrain visualization with topographic features",
    url: "mapbox://styles/mapbox/outdoors-v12",
    preview: {
      background: "#f4f3ef",
      land: "#e8e4d4",
      water: "#b3d9e8",
      text: "#4a4a4a",
    },
  },
];

// Final export with working imageUrl for every style
export const MAP_STYLES = BASE_STYLES.map(withImagePreview);
