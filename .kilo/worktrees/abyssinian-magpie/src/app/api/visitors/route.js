// src/app/api/visitors/route.js
import { NextResponse } from "next/server";
import { google } from "googleapis";
import { sqliteCache } from "@/lib/api/sqliteCache";
import {
  CITY_COORDS,
  COUNTRY_COORDS,
  geocodeLocation,
} from "@/lib/api/coordinates";
import { getPropertyById, getPropertyList } from "@/lib/gaProperties";

const locationCache = new Map();
const geocodeCache = new Map();
const geocodeQueue = [];
let isProcessingQueue = false;
const GEOCODE_DELAY = 1100;
let lastGeocodeTime = 0;
const BATCH_SIZE = 50;
const GA_REQUEST_TIMEOUT = 30000; // 30 second timeout for GA API calls
const LARGE_DATASET_THRESHOLD = 500; // Aggregate small cities when > this many rows
const SMALL_CITY_THRESHOLD = 3; // Cities with fewer users get aggregated in large datasets

class LRUCache {
  constructor(maxSize = 2000, ttl = 30 * 60 * 1000) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.ttl = ttl;
  }

  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() - item.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    this.cache.delete(key);
    this.cache.set(key, item);
    return item.data;
  }

  set(key, data) {
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  clear() {
    this.cache.clear();
  }

  size() {
    return this.cache.size;
  }
}

const detailsCache = new LRUCache(2000, 30 * 60 * 1000);

async function processGeocodeQueue() {
  if (isProcessingQueue || geocodeQueue.length === 0) return;

  isProcessingQueue = true;

  while (geocodeQueue.length > 0) {
    const { city, country, resolve, reject } = geocodeQueue.shift();
    const now = Date.now();
    const timeSinceLastRequest = now - lastGeocodeTime;

    if (timeSinceLastRequest < GEOCODE_DELAY) {
      await new Promise((r) =>
        setTimeout(r, GEOCODE_DELAY - timeSinceLastRequest),
      );
    }

    lastGeocodeTime = Date.now();

    try {
      const result = await geocodeLocation(city, country);
      resolve(result);
    } catch (error) {
      reject(error);
    }
  }

  isProcessingQueue = false;
}

async function queueGeocode(city, country) {
  return new Promise((resolve, reject) => {
    geocodeQueue.push({ city, country, resolve, reject });
    processGeocodeQueue();
  });
}

async function getCoordinates(city, country) {
  if (!city && !country) return null;
  if (city === "(not set)" || country === "(not set)") return null;
  if (country === "Unknown") return null;

  const cacheKey = `${city || ""}-${country || ""}`;

  if (locationCache.has(cacheKey)) {
    return locationCache.get(cacheKey);
  }

  const cachedGeocode = sqliteCache.getGeocode(cacheKey);
  if (cachedGeocode) {
    const result = {
      lat: cachedGeocode.lat,
      lng: cachedGeocode.lng,
      source: cachedGeocode.source,
      isCityFound: true,
    };
    locationCache.set(cacheKey, result);
    return result;
  }

  let coords = null;
  let isCityFound = false;
  let source = "database";

  if (city && city !== "(not set)") {
    const cityKey = city.toLowerCase().trim();
    coords = CITY_COORDS[cityKey];

    if (coords) {
      isCityFound = true;
      const result = { ...coords, isCityFound, source };
      locationCache.set(cacheKey, result);
      sqliteCache.setGeocode(cacheKey, coords.lat, coords.lng, source);
      return result;
    }
  }

  if (country && country !== "(not set)" && country !== "Unknown") {
    const countryKey = country.toLowerCase().trim();
    coords = COUNTRY_COORDS[countryKey];

    if (coords) {
      const result = { ...coords, isCityFound: false, source };
      locationCache.set(cacheKey, result);
      sqliteCache.setGeocode(cacheKey, coords.lat, coords.lng, source);
      return result;
    }
  }

  if (city && city !== "(not set)") {
    const geocodeCacheKey = `geocode-${cacheKey}`;

    if (geocodeCache.has(geocodeCacheKey)) {
      return geocodeCache.get(geocodeCacheKey);
    }

    try {
      const geocoded = await queueGeocode(city, country);

      if (geocoded) {
        sqliteCache.setGeocode(
          cacheKey,
          geocoded.lat,
          geocoded.lng,
          "geocoded",
        );
        geocodeCache.set(geocodeCacheKey, geocoded);
        locationCache.set(cacheKey, geocoded);
        return geocoded;
      }
    } catch (error) {
      console.error(`Geocoding failed for ${city}, ${country}:`, error);
    }
  }

  return null;
}

async function batchGetCoordinates(locations) {
  const PARALLEL_CHUNK_SIZE = 25;
  const results = [];

  for (let i = 0; i < locations.length; i += PARALLEL_CHUNK_SIZE) {
    const chunk = locations.slice(i, i + PARALLEL_CHUNK_SIZE);
    const chunkResults = await Promise.all(
      chunk.map(({ city, country }) => getCoordinates(city, country)),
    );
    results.push(...chunkResults);
    if (i + PARALLEL_CHUNK_SIZE < locations.length) {
      await new Promise((resolve) => setImmediate(resolve));
    }
  }

  return results;
}

async function getAllStats(analyticsData, propertyId, startDate) {
  // Helper to safely run reports without crashing the whole promise chain
  // Includes a timeout to prevent hanging on slow GA responses
  const safeRunReport = async (params) => {
    try {
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('GA API request timeout')), GA_REQUEST_TIMEOUT)
      );
      return await Promise.race([
        analyticsData.properties.runReport(params),
        timeoutPromise,
      ]);
    } catch (error) {
      console.warn(`Report failed (non-critical): ${error.message}`);
      // Return a mock successful response with empty rows
      return { data: { rows: [] } };
    }
  };

  try {
    const [
      deviceResponse,
      browserResponse,
      osResponse,
      referrerResponse,
      searchResponse,
      languageResponse,
      newVsReturningResponse,
      deviceBrandResponse,
      hourlyResponse,
      dailyResponse,
      channelResponse,
      pageResponse,
      screenResponse,
      engagementResponse,
      continentResponse,
      // New Advanced Reports
      eventsResponse,
      landingPageResponse,
      exitPageResponse,
      campaignResponse,
      ageResponse,
      genderResponse,
      osVersionResponse,
      deviceModelResponse,
      conversionsResponse,
      siteSearchResponse,
      referralPathResponse,
      interestResponse,
      errorResponse,
      productsResponse,
    ] = await Promise.all([
      // Existing Reports
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "deviceCategory" }],
          metrics: [{ name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
        },
      }),
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "browser" }],
          metrics: [{ name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
          limit: 10,
        },
      }),
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "operatingSystem" }],
          metrics: [{ name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
          limit: 10,
        },
      }),
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "sessionSource" }],
          metrics: [{ name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
          limit: 15,
        },
      }),
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "sessionDefaultChannelGroup" }],
          metrics: [{ name: "sessions" }],
          dimensionFilter: {
            filter: {
              fieldName: "sessionDefaultChannelGroup",
              stringFilter: {
                matchType: "EXACT",
                value: "Organic Search",
              },
            },
          },
        },
      }),

      // NEW Reports
      // Languages
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "language" }],
          metrics: [{ name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
          limit: 10,
        },
      }),
      // New vs Returning
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "newVsReturning" }],
          metrics: [{ name: "activeUsers" }],
        },
      }),
      // Device Brands
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "mobileDeviceBranding" }],
          metrics: [{ name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
          limit: 10,
        },
      }),
      // Peak Hours
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "hour" }],
          metrics: [{ name: "sessions" }],
          orderBys: [{ dimension: { dimensionName: "hour" }, desc: false }],
        },
      }),
      // Busiest Days
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "dayOfWeekName" }],
          metrics: [{ name: "sessions" }],
        },
      }),
      // Traffic Channels
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "sessionDefaultChannelGroup" }],
          metrics: [{ name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
          limit: 10,
        },
      }),
      // Top Pages
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "pagePath" }, { name: "pageTitle" }],
          metrics: [{ name: "screenPageViews" }],
          orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
          limit: 10,
        },
      }),
      // Screen Resolutions
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "screenResolution" }],
          metrics: [{ name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
          limit: 10,
        },
      }),
      // Engagement Metrics
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          metrics: [
            { name: "engagementRate" },
            { name: "bounceRate" },
            { name: "averageSessionDuration" },
          ],
        },
      }),
      // Continents
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "continent" }],
          metrics: [{ name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
        },
      }),
      // --- NEW ADVANCED REPORTS ---
      // 16. Top Events
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "eventName" }],
          metrics: [{ name: "eventCount" }],
          orderBys: [{ metric: { metricName: "eventCount" }, desc: true }],
          limit: 10,
        },
      }),
      // 17. Landing Pages
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "landingPage" }],
          metrics: [{ name: "sessions" }],
          orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
          limit: 10,
        },
      }),
      // 18. Exit Pages
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "pagePath" }],
          metrics: [{ name: "activeUsers" }], // Using activeUsers as proxy for safe fallback
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
          limit: 10,
        },
      }),
      // 19. Campaigns
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "campaignName" }],
          metrics: [{ name: "sessions" }],
          orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
          limit: 10,
        },
      }),
      // 20. Demographics: Age
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "userAgeBracket" }],
          metrics: [{ name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
        },
      }),
      // 21. Demographics: Gender
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "userGender" }],
          metrics: [{ name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
        },
      }),
      // 22. Tech: OS Version
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "operatingSystemVersion" }],
          metrics: [{ name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
          limit: 10,
        },
      }),
      // 23. Tech: Device Model
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "mobileDeviceModel" }],
          metrics: [{ name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
          limit: 10,
        },
      }),
      // 24. Conversions (Events marked as conversion)
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "eventName" }],
          metrics: [{ name: "conversions" }],
          orderBys: [{ metric: { metricName: "conversions" }, desc: true }],
          limit: 10,
        },
      }),
      // 25. Site Search
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "searchTerm" }],
          metrics: [{ name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
          limit: 10,
        },
      }),
      // 26. Referral Paths (Detailed)
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "pageReferrer" }],
          metrics: [{ name: "sessions" }],
          orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
          limit: 10,
        },
      }),
      // 27. Interests
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "brandingInterest" }], // "brandingInterest" is often available
          metrics: [{ name: "activeUsers" }],
          orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
          limit: 10,
        },
      }),
      // 28. Errors
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "eventName" }],
          metrics: [{ name: "eventCount" }],
          dimensionFilter: {
            filter: {
              fieldName: "eventName",
              inListFilter: {
                values: ["exception", "error", "file_not_found"],
                caseSensitive: false,
              },
            },
          },
          limit: 10,
        },
      }),
      // 29. Top Products (E-commerce)
      safeRunReport({
        property: `properties/${propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate: "today" }],
          dimensions: [{ name: "itemName" }],
          metrics: [{ name: "itemsViewed" }],
          orderBys: [{ metric: { metricName: "itemsViewed" }, desc: true }],
          limit: 10,
        },
      }),
    ]);

    // Parse Existing Data
    const devices = (deviceResponse.data.rows || []).map((row) => ({
      name: row.dimensionValues[0].value,
      value: parseInt(row.metricValues[0].value, 10),
    }));

    const browsers = (browserResponse.data.rows || []).map((row) => ({
      name: row.dimensionValues[0].value,
      value: parseInt(row.metricValues[0].value, 10),
    }));

    const operatingSystems = (osResponse.data.rows || []).map((row) => ({
      name: row.dimensionValues[0].value,
      value: parseInt(row.metricValues[0].value, 10),
    }));

    const referrers = (referrerResponse.data.rows || []).map((row) => ({
      referrer: row.dimensionValues[0].value,
      count: parseInt(row.metricValues[0].value, 10),
    }));

    const searchAppearances = parseInt(
      searchResponse.data.rows?.[0]?.metricValues?.[0]?.value || "0",
      10,
    );

    // Parse New Data
    const languages = (languageResponse.data.rows || []).map((row) => ({
      name: row.dimensionValues[0].value,
      value: parseInt(row.metricValues[0].value, 10),
    }));

    const newVsReturning = (newVsReturningResponse.data.rows || []).reduce(
      (acc, row) => {
        const type = row.dimensionValues[0].value; // 'new' or 'returning'
        acc[type] = parseInt(row.metricValues[0].value, 10);
        return acc;
      },
      { new: 0, returning: 0 },
    );

    const deviceBrands = (deviceBrandResponse.data.rows || []).map((row) => ({
      name: row.dimensionValues[0].value,
      value: parseInt(row.metricValues[0].value, 10),
    }));

    const peakHours = (hourlyResponse.data.rows || []).map((row) => ({
      hour: row.dimensionValues[0].value,
      sessions: parseInt(row.metricValues[0].value, 10),
    }));

    const busiestDays = (dailyResponse.data.rows || []).map((row) => ({
      day: row.dimensionValues[0].value,
      value: parseInt(row.metricValues[0].value, 10),
    }));

    const trafficChannels = (channelResponse.data.rows || []).map((row) => ({
      name: row.dimensionValues[0].value,
      value: parseInt(row.metricValues[0].value, 10),
    }));

    const topPages = (pageResponse.data.rows || []).map((row) => ({
      path: row.dimensionValues[0].value,
      title: row.dimensionValues[1].value,
      views: parseInt(row.metricValues[0].value, 10),
    }));

    const screenResolutions = (screenResponse.data.rows || []).map((row) => ({
      name: row.dimensionValues[0].value,
      value: parseInt(row.metricValues[0].value, 10),
    }));

    const engagementMetrics = {
      engagementRate:
        parseFloat(
          engagementResponse.data.rows?.[0]?.metricValues?.[0]?.value || 0,
        ) * 100,
      bounceRate:
        parseFloat(
          engagementResponse.data.rows?.[0]?.metricValues?.[1]?.value || 0,
        ) * 100,
      avgDuration: parseFloat(
        engagementResponse.data.rows?.[0]?.metricValues?.[2]?.value || 0,
      ),
    };

    // Format to 1 decimal
    engagementMetrics.engagementRate =
      Math.round(engagementMetrics.engagementRate * 10) / 10;
    engagementMetrics.bounceRate =
      Math.round(engagementMetrics.bounceRate * 10) / 10;

    const continents = (continentResponse.data.rows || []).map((row) => ({
      name: row.dimensionValues[0].value,
      value: parseInt(row.metricValues[0].value, 10),
    }));

    // --- PARSE NEW ADVANCED DATA ---
    const topEvents = (eventsResponse.data.rows || []).map((row) => ({
      name: row.dimensionValues[0].value,
      count: parseInt(row.metricValues[0].value, 10),
    }));

    const landingPages = (landingPageResponse.data.rows || []).map((row) => ({
      path: row.dimensionValues[0].value,
      sessions: parseInt(row.metricValues[0].value, 10),
    }));

    const exitPages = (exitPageResponse.data.rows || []).map((row) => ({
      path: row.dimensionValues[0].value,
      exits: parseInt(row.metricValues[0].value, 10),
    }));

    const campaigns = (campaignResponse.data.rows || []).map((row) => ({
      name: row.dimensionValues[0].value,
      sessions: parseInt(row.metricValues[0].value, 10),
    }));

    const userAgeBrackets = (ageResponse.data.rows || []).map((row) => ({
      age: row.dimensionValues[0].value,
      users: parseInt(row.metricValues[0].value, 10),
    }));

    const userGender = (genderResponse.data.rows || []).map((row) => ({
      gender: row.dimensionValues[0].value,
      users: parseInt(row.metricValues[0].value, 10),
    }));

    const osVersions = (osVersionResponse.data.rows || []).map((row) => ({
      version: row.dimensionValues[0].value,
      users: parseInt(row.metricValues[0].value, 10),
    }));

    const deviceModels = (deviceModelResponse.data.rows || []).map((row) => ({
      model: row.dimensionValues[0].value,
      users: parseInt(row.metricValues[0].value, 10),
    }));

    const conversions = (conversionsResponse.data.rows || []).map((row) => ({
      eventName: row.dimensionValues[0].value,
      count: parseInt(row.metricValues[0].value, 10),
    }));

    const searchTerms = (siteSearchResponse.data.rows || []).map((row) => ({
      term: row.dimensionValues[0].value,
      count: parseInt(row.metricValues[0].value, 10),
    }));

    const referralPaths = (referralPathResponse.data.rows || []).map((row) => ({
      path: row.dimensionValues[0].value,
      sessions: parseInt(row.metricValues[0].value, 10),
    }));

    const interests = (interestResponse.data.rows || []).map((row) => ({
      interest: row.dimensionValues[0].value,
      users: parseInt(row.metricValues[0].value, 10),
    }));

    const errorLogs = (errorResponse.data.rows || []).map((row) => ({
      errorName: row.dimensionValues[0].value,
      count: parseInt(row.metricValues[0].value, 10),
    }));

    const topProducts = (productsResponse.data.rows || []).map((row) => ({
      productName: row.dimensionValues[0].value,
      views: parseInt(row.metricValues[0].value, 10),
    }));

    return {
      devices,
      browsers,
      operatingSystems,
      referrers,
      searchAppearances,
      // New Data
      languages,
      newVsReturning,
      deviceBrands,
      peakHours,
      busiestDays,
      trafficChannels,
      topPages,
      screenResolutions,
      engagementMetrics,
      continents,
      // Advanced Data
      topEvents,
      landingPages,
      exitPages,
      campaigns,
      userAgeBrackets,
      userGender,
      osVersions,
      deviceModels,
      conversions,
      searchTerms,
      referralPaths,
      interests,
      errorLogs,
      topProducts,
    };
  } catch (error) {
    console.error("Error fetching stats:", error);
    return {
      devices: [],
      browsers: [],
      operatingSystems: [],
      referrers: [],
      searchAppearances: 0,
      languages: [],
      newVsReturning: { new: 0, returning: 0 },
      deviceBrands: [],
      peakHours: [],
      busiestDays: [],
      trafficChannels: [],
      topPages: [],
      screenResolutions: [],
      engagementMetrics: {},
      continents: [],
      // New card fallbacks
      topEvents: [],
      landingPages: [],
      exitPages: [],
      campaigns: [],
      userAgeBrackets: [],
      userGender: [],
      osVersions: [],
      deviceModels: [],
      conversions: [],
      searchTerms: [],
      referralPaths: [],
      interests: [],
      errorLogs: [],
      topProducts: [],
    };
  }
}

async function getLocationDetailedStats(
  analyticsData,
  propertyId,
  startDate,
  city,
  country,
) {
  const cacheKey = `details-${propertyId}-${city}-${country}-${startDate}`;
  const cached = detailsCache.get(cacheKey);
  if (cached) return cached;
  const sqliteCached = sqliteCache.get(cacheKey);
  if (sqliteCached) {
    detailsCache.set(cacheKey, sqliteCached);
    return sqliteCached;
  }

  try {
    const dimensionFilter = {
      andGroup: {
        expressions: [
          {
            filter: {
              fieldName: "country",
              stringFilter: {
                matchType: "EXACT",
                value: country,
              },
            },
          },
        ],
      },
    };

    if (city && city !== "(not set)") {
      dimensionFilter.andGroup.expressions.push({
        filter: {
          fieldName: "city",
          stringFilter: {
            matchType: "EXACT",
            value: city,
          },
        },
      });
    }

    const [deviceResponse, browserResponse, osResponse, referrerResponse] =
      await Promise.all([
        analyticsData.properties.runReport({
          property: `properties/${propertyId}`,
          requestBody: {
            dateRanges: [{ startDate, endDate: "today" }],
            dimensions: [{ name: "deviceCategory" }],
            metrics: [{ name: "activeUsers" }],
            dimensionFilter,
            orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
          },
        }),
        analyticsData.properties.runReport({
          property: `properties/${propertyId}`,
          requestBody: {
            dateRanges: [{ startDate, endDate: "today" }],
            dimensions: [{ name: "browser" }],
            metrics: [{ name: "activeUsers" }],
            dimensionFilter,
            orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
            limit: 5,
          },
        }),
        analyticsData.properties.runReport({
          property: `properties/${propertyId}`,
          requestBody: {
            dateRanges: [{ startDate, endDate: "today" }],
            dimensions: [{ name: "operatingSystem" }],
            metrics: [{ name: "activeUsers" }],
            dimensionFilter,
            orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
            limit: 5,
          },
        }),
        analyticsData.properties.runReport({
          property: `properties/${propertyId}`,
          requestBody: {
            dateRanges: [{ startDate, endDate: "today" }],
            dimensions: [{ name: "sessionSource" }],
            metrics: [{ name: "activeUsers" }],
            dimensionFilter,
            orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
            limit: 5,
          },
        }),
      ]);

    const result = {
      devices: (deviceResponse.data.rows || []).map((row) => ({
        name: row.dimensionValues[0].value,
        value: parseInt(row.metricValues[0].value, 10),
      })),
      browsers: (browserResponse.data.rows || []).map((row) => ({
        name: row.dimensionValues[0].value,
        value: parseInt(row.metricValues[0].value, 10),
      })),
      operatingSystems: (osResponse.data.rows || []).map((row) => ({
        name: row.dimensionValues[0].value,
        value: parseInt(row.metricValues[0].value, 10),
      })),
      referrers: (referrerResponse.data.rows || []).map((row) => ({
        name: row.dimensionValues[0].value,
        value: parseInt(row.metricValues[0].value, 10),
      })),
    };

    detailsCache.set(cacheKey, result);
    sqliteCache.set(cacheKey, result, 30 * 60 * 1000);
    return result;
  } catch (error) {
    console.error(
      `Error fetching detailed stats for ${city}, ${country}:`,
      error,
    );
    return {
      devices: [],
      browsers: [],
      operatingSystems: [],
      referrers: [],
    };
  }
}

function parseDateRange(dateRange) {
  const today = new Date();
  let startDate = "2015-08-14";

  if (dateRange.startsWith("custom-")) {
    const parts = dateRange.replace("custom-", "").split("-");
    if (parts.length >= 6) {
      startDate = `${parts[0]}-${parts[1]}-${parts[2]}`;
      const endDate = `${parts[3]}-${parts[4]}-${parts[5]}`;
      return { startDate, endDate };
    }
  }

  switch (dateRange) {
    case "today":
    case "realtime":
      startDate = new Date().toISOString().split("T")[0];
      break;
    case "7d":
      startDate = new Date(today.setDate(today.getDate() - 7))
        .toISOString()
        .split("T")[0];
      break;
    case "30d":
      startDate = new Date(today.setDate(today.getDate() - 30))
        .toISOString()
        .split("T")[0];
      break;
    case "1y":
      startDate = new Date(today.setFullYear(today.getFullYear() - 1))
        .toISOString()
        .split("T")[0];
      break;
    case "all":
    default:
      startDate = "2015-08-14";
  }

  return { startDate, endDate: "today" };
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("mode") || "historical";
  const propertyId = searchParams.get("propertyId") || "1";
  const dateRange = searchParams.get("dateRange") || "all";
  const includeDetails = searchParams.get("includeDetails") === "true";

  const property = getPropertyById(propertyId);

  const EMPTY_STATS = {
    devices: [],
    browsers: [],
    operatingSystems: [],
    referrers: [],
    searchAppearances: 0,
    languages: [],
    newVsReturning: { new: 0, returning: 0 },
    deviceBrands: [],
    peakHours: [],
    busiestDays: [],
    trafficChannels: [],
    topPages: [],
    screenResolutions: [],
    engagementMetrics: {},
    continents: [],
    // New Advanced Data
    topEvents: [],
    landingPages: [],
    exitPages: [],
    campaigns: [],
    userAgeBrackets: [],
    userGender: [],
    osVersions: [],
    deviceModels: [],
    conversions: [],
    searchTerms: [],
    referralPaths: [],
    interests: [],
    errorLogs: [],
    topProducts: [],
  };

  if (!property) {
    return NextResponse.json(
      {
        error: "Invalid property ID",
        points: [],
        usingDemoData: true,
        availableProperties: getPropertyList(),
        ...EMPTY_STATS,
      },
      { status: 400 },
    );
  }

  const cacheKey = `${propertyId}-${dateRange}-v2`;

  const isRealtime = dateRange === "today" || dateRange === "realtime";

  // Only use cache for historical data
  if (!isRealtime) {
    const cached = sqliteCache.get(cacheKey);

    if (cached) {
      console.log("✅ Cache HIT:", cacheKey);
      return NextResponse.json(cached, {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
          "X-Cache": "HIT",
        },
      });
    }
  }

  console.log(`❌ Cache MISS (Realtime: ${isRealtime}):`, cacheKey);

  if (!property.propertyId || !property.clientEmail || !property.privateKey) {
    console.error("❌ Missing credentials for property:", property.name);
    return NextResponse.json(
      {
        error: "Missing credentials for selected property",
        points: [],
        usingDemoData: true,
        propertyName: property.name,
        ...EMPTY_STATS,
      },
      { status: 200 },
    );
  }

  try {
    const privateKey = property.privateKey.replace(/\\n/g, "\n");

    const auth = new google.auth.JWT({
      email: property.clientEmail,
      key: privateKey,
      scopes: ["https://www.googleapis.com/auth/analytics.readonly"],
    });

    const analyticsData = google.analyticsdata({
      version: "v1beta",
      auth,
    });

    const { startDate, endDate } = parseDateRange(dateRange);

    console.log(
      `🌍 Fetching GA4 data for "${
        property.name
      }" (${dateRange.toUpperCase()}: ${startDate} to ${endDate})...`,
    );

    const [totalsResponse, response, statsData] = await Promise.all([
      // Dedicated total metrics query (no dimensions = true totals, no row-limit issue)
      analyticsData.properties.runReport({
        property: `properties/${property.propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate }],
          metrics: [
            { name: "totalUsers" },
            { name: "sessions" },
            { name: "screenPageViews" },
          ],
        },
      }),
      analyticsData.properties.runReport({
        property: `properties/${property.propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate }],
          dimensions: [{ name: "country" }, { name: "city" }],
          metrics: [{ name: "activeUsers" }],
          limit: 10000,
          orderBys: [
            {
              metric: { metricName: "activeUsers" },
              desc: true,
            },
          ],
        },
      }),
      getAllStats(analyticsData, property.propertyId, startDate),
    ]);

    // Parse true totals from the dedicated metrics query
    const trueTotalVisitors = parseInt(
      totalsResponse.data.rows?.[0]?.metricValues?.[0]?.value || "0",
      10,
    );
    const trueTotalSessions = parseInt(
      totalsResponse.data.rows?.[0]?.metricValues?.[1]?.value || "0",
      10,
    );
    const trueTotalPageViews = parseInt(
      totalsResponse.data.rows?.[0]?.metricValues?.[2]?.value || "0",
      10,
    );

    const totalRows = response.data.rows?.length || 0;
    console.log(`📊 Total rows received: ${totalRows}`);
    console.log(`👥 True total visitors: ${trueTotalVisitors}`);
    console.log(`📈 True total sessions: ${trueTotalSessions}`);
    console.log(`📄 True total page views: ${trueTotalPageViews}`);

    const points = [];
    let skippedCount = 0;
    let notSetCount = 0;
    let geocodedCount = 0;

    const countryAggregates = new Map();
    const locationBatches = [];
    const rowData = [];

    const totalRowCount = (response.data.rows || []).length;
    const isLargeDataset = totalRowCount > LARGE_DATASET_THRESHOLD;

    for (const row of response.data.rows || []) {
      const [country, city] = row.dimensionValues ?? [];
      const [activeUsers] = row.metricValues ?? [];

      const countryName = country?.value ?? "Unknown";
      const cityName = city?.value ?? "";
      const userCount = parseInt(activeUsers?.value ?? "0", 10) || 0;

      if (userCount === 0 || countryName === "Unknown") {
        skippedCount++;
        continue;
      }

      // For large datasets, aggregate small cities into country-level points
      // to reduce payload size and rendering load
      if (isLargeDataset && userCount < SMALL_CITY_THRESHOLD && cityName && cityName !== "(not set)") {
        if (!countryAggregates.has(countryName)) {
          countryAggregates.set(countryName, {
            country: countryName,
            value: 0,
            cities: new Set(),
          });
        }
        countryAggregates.get(countryName).value += userCount;
        countryAggregates.get(countryName).cities.add(cityName);
        skippedCount++;
        continue;
      }

      rowData.push({ countryName, cityName, userCount });
      if (cityName && cityName !== "(not set)") {
        locationBatches.push({ city: cityName, country: countryName });
      }
    }

    const batchResults = [];
    for (let i = 0; i < locationBatches.length; i += BATCH_SIZE) {
      const batch = locationBatches.slice(i, i + BATCH_SIZE);
      const results = await batchGetCoordinates(batch);
      batchResults.push(...results);
    }

    let batchIndex = 0;
    for (const { countryName, cityName, userCount } of rowData) {
      if (cityName === "(not set)" || !cityName) {
        notSetCount++;

        if (!countryAggregates.has(countryName)) {
          countryAggregates.set(countryName, {
            country: countryName,
            value: 0,
            cities: new Set(),
          });
        }
        countryAggregates.get(countryName).value += userCount;
        continue;
      }

      const locationData = batchResults[batchIndex++];

      if (!locationData || isNaN(locationData.lat) || isNaN(locationData.lng)) {
        skippedCount++;

        if (!countryAggregates.has(countryName)) {
          countryAggregates.set(countryName, {
            country: countryName,
            value: 0,
            cities: new Set(),
          });
        }
        countryAggregates.get(countryName).value += userCount;
        countryAggregates.get(countryName).cities.add(cityName);
        continue;
      }

      if (locationData.isCityFound) {
        if (locationData.source === "geocoded") {
          geocodedCount++;
        }

        let detailedStats = null;
        if (includeDetails) {
          detailedStats = await getLocationDetailedStats(
            analyticsData,
            property.propertyId,
            startDate,
            cityName,
            countryName,
          );
        }

        points.push({
          id: `${countryName}-${cityName}-${locationData.lat}-${locationData.lng}`,
          country: countryName,
          city: cityName,
          lat: locationData.lat,
          lng: locationData.lng,
          value: userCount,
          isAggregated: false,
          source: locationData.source,
          ...(detailedStats && { details: detailedStats }),
        });
      } else {
        if (!countryAggregates.has(countryName)) {
          countryAggregates.set(countryName, {
            country: countryName,
            value: 0,
            cities: new Set(),
          });
        }
        countryAggregates.get(countryName).value += userCount;
        if (cityName) {
          countryAggregates.get(countryName).cities.add(cityName);
        }
      }
    }

    countryAggregates.forEach((agg, countryName) => {
      const countryCoords = COUNTRY_COORDS[countryName.toLowerCase()];

      if (countryCoords && agg.value > 0) {
        const cityList = Array.from(agg.cities).slice(0, 3).join(", ");
        const cityLabel =
          agg.cities.size > 0
            ? `${countryName} (${cityList}${agg.cities.size > 3 ? "..." : ""})`
            : `${countryName} (Various)`;

        points.push({
          id: `${countryName}-aggregated`,
          country: countryName,
          city: cityLabel,
          lat: countryCoords.lat,
          lng: countryCoords.lng,
          value: agg.value,
          isAggregated: true,
          source: "country-aggregate",
        });
      }
    });

    console.log(
      `✨ Successfully mapped: ${
        points.filter((p) => !p.isAggregated).length
      } city-specific locations`,
    );
    console.log(`🔍 Geocoded: ${geocodedCount} new locations`);
    console.log(
      `📦 Created ${
        points.filter((p) => p.isAggregated).length
      } aggregated country points`,
    );
    console.log(
      `⏭️  Skipped: ${skippedCount} entries (including ${notSetCount} "(not set)" entries)`,
    );

    const responseData = {
      points,
      updatedAt: new Date().toISOString(),
      usingDemoData: false,
      mode,
      propertyId: property.id,
      propertyName: property.name,
      dateRange,
      startDate,
      totalVisitors: trueTotalVisitors,
      totalSessions: trueTotalSessions,
      totalPageViews: trueTotalPageViews,
      searchAppearances: statsData.searchAppearances,
      stats: {
        citySpecific: points.filter((p) => !p.isAggregated).length,
        aggregated: points.filter((p) => p.isAggregated).length,
        geocoded: geocodedCount,
        skipped: skippedCount,
      },
      devices: statsData.devices,
      browsers: statsData.browsers,
      operatingSystems: statsData.operatingSystems,
      referrers: statsData.referrers,
      // New Data Fields
      languages: statsData.languages,
      newVsReturning: statsData.newVsReturning,
      deviceBrands: statsData.deviceBrands,
      peakHours: statsData.peakHours,
      busiestDays: statsData.busiestDays,
      trafficChannels: statsData.trafficChannels,
      topPages: statsData.topPages,
      screenResolutions: statsData.screenResolutions,
      engagementMetrics: statsData.engagementMetrics,
      continents: statsData.continents,
      // Advanced Stats
      topEvents: statsData.topEvents,
      landingPages: statsData.landingPages,
      exitPages: statsData.exitPages,
      campaigns: statsData.campaigns,
      userAgeBrackets: statsData.userAgeBrackets,
      userGender: statsData.userGender,
      osVersions: statsData.osVersions,
      deviceModels: statsData.deviceModels,
      conversions: statsData.conversions,
      searchTerms: statsData.searchTerms,
      referralPaths: statsData.referralPaths,
      interests: statsData.interests,
      errorLogs: statsData.errorLogs,
      topProducts: statsData.topProducts,
    };

    // Only cache historical data
    if (!isRealtime) {
      sqliteCache.set(cacheKey, responseData, 600000);
    }

    return NextResponse.json(responseData, {
      status: 200,
      headers: {
        "Cache-Control": isRealtime
          ? "no-store, no-cache, must-revalidate, proxy-revalidate"
          : "public, s-maxage=300, stale-while-revalidate=600",
        "X-Cache": "MISS",
      },
    });
  } catch (error) {
    console.error(
      `❌ Error fetching data for "${property.name}":`,
      error.message,
    );
    return NextResponse.json(
      {
        error: error.message,
        points: [],
        usingDemoData: true,
        propertyName: property.name,
        ...EMPTY_STATS,
      },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { propertyId, city, country, startDate } = body;

    const property = getPropertyById(propertyId);
    if (
      !property?.propertyId ||
      !property?.clientEmail ||
      !property?.privateKey
    ) {
      return NextResponse.json({ error: "Invalid property" }, { status: 400 });
    }
    const privateKey = property.privateKey.replace(/\\n/g, "\n");
    const auth = new google.auth.JWT({
      email: property.clientEmail,
      key: privateKey,
      scopes: ["https://www.googleapis.com/auth/analytics.readonly"],
    });

    const analyticsData = google.analyticsdata({ version: "v1beta", auth });

    const details = await getLocationDetailedStats(
      analyticsData,
      property.propertyId,
      startDate,
      city,
      country,
    );

    return NextResponse.json(
      { details },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
        },
      },
    );
  } catch (error) {
    console.error("Error fetching location details:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function OPTIONS() {
  return NextResponse.json({
    properties: getPropertyList(),
  });
}
