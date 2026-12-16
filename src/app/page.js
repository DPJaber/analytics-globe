// src/app/page.js
import ErrorBoundary from "@/components/ErrorBoundary";
import Globe from "@/components/Globe";
import JsonLd from "@/components/JsonLd";
import { getPropertyList } from "@/lib/gaProperties";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <main className="dashboard-page relative overflow-hidden bg-black text-white">
      {/* Structured data for SEO */}
      <JsonLd />
      {/* Space background layer */}
      <div className="space-background" />

      {/* Starfield layers with parallax */}
      <div className="stars-layer stars-far" />
      <div className="stars-layer stars-mid" />
      <div className="stars-layer stars-near" />

      {/* Shooting stars container */}
      <div className="shooting-stars-container">
        <div
          className="shooting-star"
          style={{
            "--delay": "2s",
            "--duration": "1.5s",
            "--repeat": "30s",
            "--top": "20%",
            "--left": "10%",
          }}
        />
        <div
          className="shooting-star"
          style={{
            "--delay": "5s",
            "--duration": "1.8s",
            "--repeat": "60s",
            "--top": "40%",
            "--left": "80%",
          }}
        />
        <div
          className="shooting-star"
          style={{
            "--delay": "8s",
            "--duration": "1.3s",
            "--repeat": "30s",
            "--top": "60%",
            "--left": "30%",
          }}
        />
        <div
          className="shooting-star"
          style={{
            "--delay": "12s",
            "--duration": "1.6s",
            "--repeat": "60s",
            "--top": "15%",
            "--left": "60%",
          }}
        />
        <div
          className="shooting-star"
          style={{
            "--delay": "16s",
            "--duration": "1.4s",
            "--repeat": "30s",
            "--top": "70%",
            "--left": "90%",
          }}
        />
        <div
          className="shooting-star"
          style={{
            "--delay": "20s",
            "--duration": "1.7s",
            "--repeat": "60s",
            "--top": "35%",
            "--left": "5%",
          }}
        />
        <div
          className="shooting-star"
          style={{
            "--delay": "24s",
            "--duration": "1.5s",
            "--repeat": "30s",
            "--top": "80%",
            "--left": "50%",
          }}
        />
        <div
          className="shooting-star"
          style={{
            "--delay": "28s",
            "--duration": "1.9s",
            "--repeat": "60s",
            "--top": "25%",
            "--left": "75%",
          }}
        />
      </div>

      {/* Nebula clouds */}
      <div className="nebula nebula-1" />
      <div className="nebula nebula-2" />
      <div className="nebula nebula-3" />
      <div className="nebula nebula-4" />

      {/* Subtle ambient glows */}
      <div className="pointer-events-none absolute top-1/4 -left-40 h-[600px] w-[600px] rounded-full bg-purple-600/10 blur-[100px] hidden sm:block animate-pulse-slow" />
      <div
        className="pointer-events-none absolute top-1/2 -right-32 h-[500px] w-[500px] rounded-full bg-blue-600/8 blur-[100px] hidden sm:block animate-pulse-slow"
        style={{ animationDelay: "2s" }}
      />
      <div
        className="pointer-events-none absolute bottom-1/4 left-1/3 h-[400px] w-[400px] rounded-full bg-cyan-500/8 blur-[100px] hidden sm:block animate-pulse-slow"
        style={{ animationDelay: "4s" }}
      />

      {/* Noise overlay */}
      <div className="noise-overlay" />

      {/* Main content */}
      <div className="relative z-10 flex h-full min-h-0 flex-col">
        <section className="min-h-0 flex-1">
          <div className="h-full w-full bg-transparent">
            <ErrorBoundary>
              <Globe availableProperties={getPropertyList()} />
            </ErrorBoundary>
          </div>
        </section>
      </div>
    </main>
  );
}
