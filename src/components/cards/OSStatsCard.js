// src/components/cards/OSStatsCard.js

"use client";

import { useMemo, useState } from "react";
import EmptyState from "./EmptyState";

export default function OSStatsCard({ operatingSystems = [] }) {
  const [expandedIndex, setExpandedIndex] = useState(null);

  const totalOS = useMemo(
    () => operatingSystems.reduce((sum, os) => sum + os.value, 0),
    [operatingSystems],
  );

  const getOSIcon = (osName) => {
    const name = osName.toLowerCase();
    if (name.includes("windows")) return "🪟";
    if (name.includes("mac") || name.includes("macos")) return "🍎";
    if (name.includes("ios")) return "📱";
    if (name.includes("android")) return "🤖";
    if (name.includes("linux")) return "🐧";
    if (name.includes("chrome")) return "💿";
    if (name.includes("ubuntu")) return "🟠";
    if (name.includes("fedora")) return "🔵";
    if (name.includes("debian")) return "🔴";
    return "💻";
  };

  const formatOSDetails = (osName) => {
    const versionMatch = osName.match(/^([a-zA-Z\s]+)\s+([\d.]+)/);

    if (versionMatch) {
      return {
        name: versionMatch[1].trim(),
        version: versionMatch[2],
        full: osName,
      };
    }

    return {
      name: osName,
      version: "",
      full: osName,
    };
  };

  const getOSCategory = (osName) => {
    const name = osName.toLowerCase();
    if (name.includes("windows")) return "Desktop";
    if (name.includes("mac") || name.includes("macos")) return "Desktop";
    if (
      name.includes("linux") ||
      name.includes("ubuntu") ||
      name.includes("fedora") ||
      name.includes("debian")
    )
      return "Desktop/Server";
    if (name.includes("ios")) return "Mobile (Apple)";
    if (name.includes("android")) return "Mobile (Google)";
    if (name.includes("chrome")) return "ChromeOS";
    return "Other";
  };

  // if (operatingSystems.length === 0) {
  //   return null;
  // }

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.5s" }}
    >
      {/* Neon header */}
      <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="absolute inset-0 bg-cyan-400/20 blur-md rounded-lg" />
            <div className="relative flex items-center justify-center w-7 h-7 rounded-lg border-2 border-cyan-400/60 bg-slate-900/50">
              <span className="text-sm">💻</span>
            </div>
          </div>
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-cyan-300">
            Operating Systems
          </div>
        </div>
        <div className="px-2 py-0.5 rounded border border-cyan-400/50 bg-cyan-500/10 neon-glow">
          <span className="text-[9px] sm:text-[10px] font-bold text-cyan-300">
            {totalOS.toLocaleString()}
          </span>
        </div>
      </div>

      {/* OS list with neon accents */}
      <div className="space-y-2 flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
        {operatingSystems.length === 0 ? (
          <EmptyState message="No OS data" icon="💻" />
        ) : (
          operatingSystems.map((os, index) => {
            const percentage =
              totalOS > 0 ? ((os.value / totalOS) * 100).toFixed(1) : 0;
            const details = formatOSDetails(os.name);
            const category = getOSCategory(os.name);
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
                        {getOSIcon(os.name)}
                      </span>
                      <div className="flex flex-col flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] sm:text-xs text-slate-100 font-semibold truncate">
                            {details.name}
                          </span>
                          {details.version && (
                            <span className="text-[7px] sm:text-[8px] text-cyan-400/90 bg-cyan-500/20 px-1 py-0.5 rounded border border-cyan-400/30">
                              v{details.version}
                            </span>
                          )}
                        </div>
                        <span className="text-[8px] sm:text-[9px] text-cyan-400/80 font-medium">
                          {category}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[10px] sm:text-xs font-bold text-cyan-300 drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]">
                        {os.value.toLocaleString()}
                      </span>
                      <div className="px-1.5 py-0.5 rounded border border-cyan-400/40 bg-cyan-500/10">
                        <span className="text-[9px] sm:text-[10px] font-bold text-cyan-300">
                          {percentage}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Expanded: Show full details and enhanced stats */}
                  {isExpanded && (
                    <div className="mt-2 pt-2 border-t border-cyan-400/20 space-y-2">
                      {/* Full OS String */}
                      {details.full !== details.name && (
                        <div className="text-[9px] sm:text-[10px] text-slate-300 break-all">
                          <span className="font-bold text-cyan-400">→ </span>
                          {details.full}
                        </div>
                      )}

                      {/* Neon Progress Bar */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[8px] sm:text-[9px]">
                          <span className="text-cyan-400/80 font-medium">
                            Usage Share
                          </span>
                          <span className="text-cyan-300 font-bold">
                            {percentage}%
                          </span>
                        </div>
                        <div className="relative w-full bg-slate-800/50 rounded-full h-1.5 overflow-hidden border border-cyan-400/20">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-500 via-cyan-400 to-blue-500 rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(56,189,248,0.6)]"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>

                      {/* Additional Stats with Neon Style */}
                      <div className="grid grid-cols-2 gap-2 text-[8px] sm:text-[9px]">
                        <div className="relative p-1.5 rounded border border-cyan-400/30 bg-slate-900/50">
                          <div className="absolute top-0 left-0 w-1 h-1 border-t border-l border-cyan-400/50 rounded-tl" />
                          <div className="text-cyan-400/70 font-medium">
                            Visits
                          </div>
                          <div className="text-slate-100 font-bold">
                            {os.value.toLocaleString()}
                          </div>
                        </div>
                        <div className="relative p-1.5 rounded border border-cyan-400/30 bg-slate-900/50">
                          <div className="absolute bottom-0 right-0 w-1 h-1 border-b border-r border-cyan-400/50 rounded-br" />
                          <div className="text-cyan-400/70 font-medium">
                            Share
                          </div>
                          <div className="text-cyan-300 font-bold drop-shadow-[0_0_4px_rgba(56,189,248,0.5)]">
                            {percentage}%
                          </div>
                        </div>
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
