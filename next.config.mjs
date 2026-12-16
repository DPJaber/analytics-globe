/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  transpilePackages: ["mapbox-gl", "react-map-gl"],

  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error", "warn"] } : false,
  },

  // Move reactCompiler out of experimental
  reactCompiler: true,

  experimental: {
    // Remove reactCompiler from here
    optimizePackageImports: [
      "react-map-gl",
      "mapbox-gl",
      "@dicebear/core",
      "@dicebear/adventurer",
      "@dicebear/avataaars",
      "@dicebear/big-ears",
      "@dicebear/bottts",
      "@dicebear/croodles",
      "@dicebear/fun-emoji",
      "@dicebear/icons",
      "@dicebear/identicon",
      "@dicebear/initials",
      "@dicebear/lorelei",
      "@dicebear/micah",
      "@dicebear/miniavs",
      "@dicebear/notionists",
      "@dicebear/open-peeps",
      "@dicebear/personas",
      "@dicebear/pixel-art",
      "@dicebear/rings",
      "@dicebear/shapes",
      "@dicebear/thumbs",
      "supercluster",
    ],
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },

  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  // Add empty turbopack config to silence the webpack warning
  // Turbopack doesn't support custom configurations yet, but your app
  // should work fine without them as Turbopack handles optimization differently
  turbopack: {},

  // Keep webpack config for when running with --webpack flag
  webpack: (config, { isServer, dev }) => {
    // Optimize chunk splitting
    config.optimization.splitChunks = {
      chunks: "all",
      cacheGroups: {
        default: false,
        vendors: false,

        mapbox: {
          name: "mapbox",
          test: /[\\/]node_modules[\\/](mapbox-gl|react-map-gl)[\\/]/,
          priority: 50,
          reuseExistingChunk: true,
        },

        supercluster: {
          name: "supercluster",
          test: /[\\/]node_modules[\\/](supercluster|d3-geo)[\\/]/,
          priority: 45,
        },

        dicebear: {
          name: "dicebear",
          test: /[\\/]node_modules[\\/]@dicebear[\\/]/,
          priority: 40,
          reuseExistingChunk: true,
        },

        google: {
          name: "google",
          test: /[\\/]node_modules[\\/](googleapis|google-auth-library)[\\/]/,
          priority: 38,
          reuseExistingChunk: true,
        },

        react: {
          name: "react",
          test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
          priority: 30,
          reuseExistingChunk: true,
        },

        swr: {
          name: "swr",
          test: /[\\/]node_modules[\\/](swr)[\\/]/,
          priority: 25,
          reuseExistingChunk: true,
        },

        commons: {
          name: "commons",
          minChunks: 2,
          priority: 20,
          reuseExistingChunk: true,
        },

        lib: {
          test: /[\\/]src[\\/](components|lib|hooks)[\\/]/,
          name: "lib",
          minChunks: 2,
          priority: 15,
          reuseExistingChunk: true,
        },
      },
    };

    // Optimize for production
    if (!dev) {
      config.resolve.alias = {
        ...config.resolve.alias,
        "mapbox-gl": "mapbox-gl/dist/mapbox-gl.js",
      };
    }

    // Handle mapbox-gl worker (client-side only)
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
      };
    }

    return config;
  },

  poweredByHeader: false,

  async headers() {
    return [
      {
        source: "/api/visitors",
        headers: [
          {
            key: "Cache-Control",
            value: "private, no-store, max-age=0",
          },
          {
            key: "CDN-Cache-Control",
            value: "no-store",
          },
        ],
      },
      {
        source: "/api/cache/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=1800, stale-while-revalidate=3600",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin",
          },
        ],
      },
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },

  async redirects() {
    return [];
  },

  typescript: {
    ignoreBuildErrors: false,
  },

  // Remove eslint config (no longer supported here)
  // ESLint will still run during builds via next lint
};

export default nextConfig;
