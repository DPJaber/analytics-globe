// src/components/cards/BrowserStatsCard.js

"use client";

import { useMemo, useState } from "react";
import EmptyState from "./EmptyState";

export default function BrowserStatsCard({ browsers = [] }) {
  const [expandedIndex, setExpandedIndex] = useState(null);

  const totalVisits = useMemo(
    () => browsers.reduce((sum, b) => sum + b.value, 0),
    [browsers],
  );

  const getBrowserIcon = (browserName) => {
    const name = browserName.toLowerCase();
    if (name.includes("chrome")) return "🌐";
    if (name.includes("safari")) return "🧭";
    if (name.includes("firefox")) return "🦊";
    if (name.includes("edge")) return "🌊";
    if (name.includes("opera")) return "🎭";
    if (name.includes("brave")) return "🦁";
    if (name.includes("samsung")) return "📱";
    return "🌍";
  };

  const formatBrowserDetails = (browserName) => {
    const versionMatch = browserName.match(/(\d+\.?\d*\.?\d*)/);
    const version = versionMatch ? versionMatch[1] : null;
    let cleanName = browserName;
    if (version) {
      cleanName = browserName.split(version)[0].trim();
    }
    return {
      name: cleanName || browserName,
      version: version,
      full: browserName,
    };
  };

  // if (browsers.length === 0) {
  //   return null;
  // }

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.4s" }}
    >
      {/* Neon header */}
      <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="absolute inset-0 bg-cyan-400/20 blur-md rounded-lg" />
            <div className="relative flex items-center justify-center w-7 h-7 rounded-lg border-2 border-cyan-400/60 bg-slate-900/50">
              <span className="text-sm">🌐</span>
            </div>
          </div>
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-cyan-300">
            Browsers
          </div>
        </div>
        <div className="px-2 py-0.5 rounded border border-cyan-400/50 bg-cyan-500/10 neon-glow">
          <span className="text-[9px] sm:text-[10px] font-bold text-cyan-300">
            {totalVisits.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Browser list with neon accents */}
      <div className="space-y-2 flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
        {browsers.length === 0 ? (
          <EmptyState message="No browser data" icon="🌐" />
        ) : (
          browsers.map((browser, index) => {
            const percentage =
              totalVisits > 0
                ? ((browser.value / totalVisits) * 100).toFixed(1)
                : 0;
            const details = formatBrowserDetails(browser.name);
            const isExpanded = expandedIndex === index;

            return (
              <div
                key={index}
                className="group cursor-pointer"
                onClick={() => setExpandedIndex(isExpanded ? null : index)}
              >
                <div className="relative p-2 rounded-lg border border-slate-700/50 hover:border-cyan-400/60 transition-all duration-300 bg-slate-900/30 hover:bg-slate-800/40 group-hover:neon-glow-subtle">
                  {/* Corner accents */}
                  <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-lg group-hover:border-cyan-400/80 transition-colors" />
                  <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400/40 rounded-br-lg group-hover:border-cyan-400/80 transition-colors" />

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-base flex-shrink-0 filter drop-shadow-[0_0_6px_rgba(56,189,248,0.6)]">
                        {getBrowserIcon(browser.name)}
                      </span>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-[10px] sm:text-xs text-slate-100 font-semibold truncate">
                          {details.name}
                        </span>
                        {details.version && (
                          <span className="text-[8px] sm:text-[9px] text-cyan-400/80 font-medium">
                            v{details.version}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[10px] sm:text-xs font-bold text-cyan-300 drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]">
                        {browser.value.toLocaleString()}
                      </span>
                      <div className="px-1.5 py-0.5 rounded border border-cyan-400/40 bg-cyan-500/10">
                        <span className="text-[9px] sm:text-[10px] font-bold text-cyan-300">
                          {percentage}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {isExpanded && details.full !== details.name && (
                    <div className="mt-2 pt-2 border-t border-cyan-400/20">
                      <div className="text-[9px] sm:text-[10px] text-slate-300 break-all">
                        <span className="font-bold text-cyan-400">→ </span>
                        {details.full}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
