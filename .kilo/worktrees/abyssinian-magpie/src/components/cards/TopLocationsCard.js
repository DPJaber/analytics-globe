// src/components/cards/TopLocationsCard.js

"use client";

import Flag from "react-flagkit";
import { countryToFlagCode } from "@/lib/api/countryFlags";
import { useMemo } from "react";
import EmptyState from "./EmptyState";

export default function TopLocationsCard({ points }) {
  // Sort and limit points
  const topPoints = useMemo(() => {
    if (!points || points.length === 0) return [];

    return points
      .slice()
      .sort((a, b) => b.value - a.value)
      .slice(
        0,
        typeof window !== "undefined" && window.innerWidth < 640 ? 5 : 6,
      );
  }, [points]);

  const totalVisitors = useMemo(
    () => topPoints.reduce((sum, point) => sum + point.value, 0),
    [topPoints],
  );

  const getRankingStyle = (index) => {
    switch (index) {
      case 0:
        return "bg-gradient-to-br from-yellow-400 to-amber-500 text-slate-900 shadow-[0_0_12px_rgba(251,191,36,0.6)] border-yellow-400/60";
      case 1:
        return "bg-gradient-to-br from-slate-300 to-slate-400 text-slate-900 shadow-[0_0_10px_rgba(148,163,184,0.5)] border-slate-300/60";
      case 2:
        return "bg-gradient-to-br from-orange-500 to-amber-700 text-white shadow-[0_0_10px_rgba(249,115,22,0.5)] border-orange-500/60";
      default:
        return "bg-slate-800/50 text-cyan-300 border-cyan-400/40";
    }
  };

  // if (!points || points.length === 0) return null;

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.2s" }}
    >
      {/* Neon header */}
      <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="absolute inset-0 bg-cyan-400/20 blur-md rounded-lg" />
            <div className="relative flex items-center justify-center w-7 h-7 rounded-lg border-2 border-cyan-400/60 bg-slate-900/50">
              <span className="text-sm">🏆</span>
            </div>
          </div>
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-cyan-300">
            Top Locations
          </div>
        </div>
        <div className="px-2 py-0.5 rounded border border-cyan-400/50 bg-cyan-500/10 neon-glow">
          <span className="text-[9px] sm:text-[10px] font-bold text-cyan-300">
            {totalVisitors.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Locations list with neon accents */}
      <div className="space-y-1.5 flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
        {points.length === 0 ? (
          <EmptyState message="No location data" icon="🏆" />
        ) : (
          topPoints.map((point, index) => {
            const percentage =
              totalVisitors > 0
                ? ((point.value / totalVisitors) * 100).toFixed(1)
                : 0;

            return (
              <div key={point.id} className="group">
                <div className="relative p-2 rounded-lg border border-slate-700/50 hover:border-cyan-400/60 transition-all duration-300 bg-slate-900/30 hover:bg-slate-800/40 group-hover:neon-glow-subtle">
                  {/* Corner accents */}
                  <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-lg group-hover:border-cyan-400/80 transition-colors" />
                  <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400/40 rounded-br-lg group-hover:border-cyan-400/80 transition-colors" />

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      {/* Ranking badge with neon effect */}
                      <div
                        className={`flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[9px] sm:text-[10px] font-bold flex-shrink-0 border-2 ${getRankingStyle(
                          index,
                        )}`}
                      >
                        {index + 1}
                      </div>

                      {/* Flag and location */}
                      <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        {countryToFlagCode[point.country] && (
                          <Flag
                            country={countryToFlagCode[point.country]}
                            className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0 rounded-[2px] shadow-sm"
                            aria-label={`${point.country} flag`}
                          />
                        )}
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="text-[10px] sm:text-xs text-slate-100 font-semibold truncate">
                            {point.city}
                          </span>
                          <span className="text-[8px] sm:text-[9px] text-cyan-400/80 font-medium">
                            {point.country}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className="text-[10px] sm:text-xs font-bold text-cyan-300 drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]">
                        {point.value.toLocaleString()}
                      </span>
                      <div className="px-1.5 py-0.5 rounded border border-cyan-400/40 bg-cyan-500/10">
                        <span className="text-[9px] sm:text-[10px] font-bold text-cyan-300">
                          {percentage}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
