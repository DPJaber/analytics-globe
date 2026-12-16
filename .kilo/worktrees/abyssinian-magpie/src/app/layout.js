// src/app/layout.js
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Viewport export (Next.js 14+ requirement)
export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#020617",
};

export const metadata = {
  title: "Analytics Globe | 3D Real-Time Website Traffic Visualization",
  description:
    "A sci-fi inspired 3D analytics dashboard that visualizes your Google Analytics 4 website traffic on an interactive globe. See visitors as living avatars, track engagement in real-time, and monitor your website from a stunning command center interface.",
  keywords: [
    "analytics dashboard",
    "Google Analytics 4",
    "GA4 visualization",
    "website traffic",
    "real-time analytics",
    "3D globe",
    "data visualization",
    "traffic monitoring",
    "visitor tracking",
    "analytics globe",
  ],
  authors: [{ name: "Analytics Globe" }],
  creator: "Analytics Globe",
  publisher: "Analytics Globe",
  applicationName: "Analytics Globe",
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  // Open Graph for social sharing (Facebook, LinkedIn, etc.)
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Analytics Globe",
    title: "Analytics Globe | 3D Real-Time Website Traffic Visualization",
    description:
      "Transform your Google Analytics data into an immersive 3D experience. Watch visitors appear on an interactive globe with sci-fi aesthetics.",
    images: [
      {
        url: "/logo.webp",
        width: 1200,
        height: 630,
        alt: "Analytics Globe - 3D Website Traffic Visualization Dashboard",
      },
    ],
  },
  // Twitter Card
  twitter: {
    card: "summary_large_image",
    title: "Analytics Globe | 3D Real-Time Website Traffic Visualization",
    description:
      "Transform your Google Analytics data into an immersive 3D experience. Watch visitors appear on an interactive globe.",
    images: ["/logo.webp"],
  },
  // Icons configuration
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  // Web app manifest
  manifest: "/site.webmanifest",
  // Additional SEO
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "technology",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#020617" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />

        {/* Mapbox GL CSS */}
        <link
          href="https://api.mapbox.com/mapbox-gl-js/v3.1.2/mapbox-gl.css"
          rel="stylesheet"
        />

        {/* Next.js handles chunk preloading automatically */}

        {/* DNS prefetch for external resources */}
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://unpkg.com" />
        <link rel="dns-prefetch" href="https://api.mapbox.com" />
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
          crossOrigin="anonymous"
        />
        <link
          rel="preconnect"
          href="https://unpkg.com"
          crossOrigin="anonymous"
        />
        <link
          rel="preconnect"
          href="https://api.mapbox.com"
          crossOrigin="anonymous"
        />

        {/* Inline critical CSS for loading state */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
          .fast-load-bg {
            background: radial-gradient(circle at 10% 20%, #0f1729 0%, #020617 55%, #010314 100%);
            min-height: 100vh;
          }
        `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased fast-load-bg`}
      >
        <script
          dangerouslySetInnerHTML={{
            __html: `
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
`,
          }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
