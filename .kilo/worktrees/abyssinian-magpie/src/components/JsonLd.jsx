// src/components/JsonLd.jsx
// Structured data component for rich search results

export default function JsonLd() {
    const structuredData = {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Analytics Globe",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description:
            "A sci-fi inspired 3D analytics dashboard that visualizes your Google Analytics 4 website traffic on an interactive globe. See visitors as living avatars, track engagement in real-time, and monitor your website from a stunning command center interface.",
        offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
        },
        featureList: [
            "3D Interactive Globe Visualization",
            "Google Analytics 4 Integration",
            "Real-time Visitor Tracking",
            "Customizable Avatar System",
            "30+ Analytics Cards",
            "Multiple Map Themes",
            "Sci-Fi Command Center Aesthetic",
        ],
        screenshot: "/logo.webp",
        softwareHelp: {
            "@type": "CreativeWork",
            name: "Analytics Globe Documentation",
        },
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
    );
}
