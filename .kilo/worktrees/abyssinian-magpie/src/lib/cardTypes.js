// src/lib/cardTypes.js

export const CARD_TYPES = {
  // Existing cards
  unifiedControl: {
    id: "unifiedControl",
    name: "Control Panel",
    icon: "⚙️",
    description: "Main dashboard controls",
  },
  topLocations: {
    id: "topLocations",
    name: "Top Locations",
    icon: "🏆",
    description: "Most visited cities and countries",
  },
  devices: {
    id: "devices",
    name: "Device Types",
    icon: "📱",
    description: "Desktop, mobile, tablet breakdown",
  },
  browsers: {
    id: "browsers",
    name: "Browsers",
    icon: "🌐",
    description: "Chrome, Safari, Firefox usage",
  },
  operatingSystems: {
    id: "operatingSystems",
    name: "Operating Systems",
    icon: "💻",
    description: "Windows, macOS, iOS stats",
  },
  referrers: {
    id: "referrers",
    name: "Traffic Sources",
    icon: "🔗",
    description: "Where your visitors come from",
  },

  // New cards
  // New cards (Existing ones kept + new advanced ones)
  languages: {
    id: "languages",
    name: "Languages",
    icon: "🗣️",
    description: "Visitor language preferences",
  },
  newVsReturning: {
    id: "newVsReturning",
    name: "New vs Returning",
    icon: "👥",
    description: "User retention and loyalty",
  },
  deviceBrands: {
    id: "deviceBrands",
    name: "Device Brands",
    icon: "🏷️",
    description: "Apple, Samsung, Google & more",
  },
  peakHours: {
    id: "peakHours",
    name: "Peak Hours",
    icon: "🕐",
    description: "Busiest times of day",
  },
  busiestDays: {
    id: "busiestDays",
    name: "Busiest Days",
    icon: "📅",
    description: "Weekly traffic patterns",
  },
  trafficChannels: {
    id: "trafficChannels",
    name: "Traffic Channels",
    icon: "🚀",
    description: "Direct, organic, paid, social",
  },
  topPages: {
    id: "topPages",
    name: "Top Pages",
    icon: "📄",
    description: "Most visited pages on your site",
  },
  screenResolutions: {
    id: "screenResolutions",
    name: "Screen Sizes",
    icon: "🖥️",
    description: "Display resolutions & sizes",
  },
  engagement: {
    id: "engagement",
    name: "Engagement",
    icon: "📈",
    description: "Bounce rate & session durations",
  },
  continents: {
    id: "continents",
    name: "Continents",
    icon: "🌍",
    description: "Global traffic distribution",
  },
  // --- ADVANCED CARDS ---
  topEvents: {
    id: "topEvents",
    name: "Top Events",
    icon: "🎯",
    description: "Key user interactions",
  },
  landingPages: {
    id: "landingPages",
    name: "Landing Pages",
    icon: "🛬",
    description: "First page seen",
  },
  exitPages: {
    id: "exitPages",
    name: "Exit Pages",
    icon: "🚪",
    description: "Where users leave",
  },
  siteSearch: {
    id: "siteSearch",
    name: "Site Search",
    icon: "🔍",
    description: "What users search for",
  },
  sessionQuality: {
    id: "sessionQuality",
    name: "Session Quality",
    icon: "💎",
    description: "Engagement & duration",
  },
  scrollDepth: {
    id: "scrollDepth",
    name: "Scroll Depth",
    icon: "📜",
    description: "How far they read",
  },
  campaigns: {
    id: "campaigns",
    name: "Campaigns",
    icon: "📣",
    description: "Marketing performance",
  },
  socialMedia: {
    id: "socialMedia",
    name: "Social Media",
    icon: "👍",
    description: "Social network traffic",
  },
  referralPaths: {
    id: "referralPaths",
    name: "Referral Paths",
    icon: "🔗",
    description: "Specific linking pages",
  },
  userLoyalty: {
    id: "userLoyalty",
    name: "User Loyalty",
    icon: "❤️",
    description: "Retention frequency",
  },
  interests: {
    id: "interests",
    name: "Interests",
    icon: "🎭",
    description: "Audience categories",
  },
  demographics: {
    id: "demographics",
    name: "Demographics",
    icon: "👥",
    description: "Age & Gender",
  },
  errorLogs: {
    id: "errorLogs",
    name: "Error Log",
    icon: "⚠️",
    description: "Crashes & 404s",
  },
  deviceModels: {
    id: "deviceModels",
    name: "Device Models",
    icon: "📲",
    description: "Specific hardware",
  },
  osVersions: {
    id: "osVersions",
    name: "OS Versions",
    icon: "#️⃣",
    description: "System updates",
  },
  conversions: {
    id: "conversions",
    name: "Conversions",
    icon: "💰",
    description: "Goal completions",
  },
  topProducts: {
    id: "topProducts",
    name: "Top Products",
    icon: "🛍️",
    description: "Best sellers",
  },
};

export const DEFAULT_LEFT_CARDS = ["unifiedControl", "topLocations", "devices"];
export const DEFAULT_RIGHT_CARDS = [
  "referrers",
  "browsers",
  "operatingSystems",
];
