// src/components/cards/ContinentsCard.js
"use client";

import { useMemo } from "react";
import EmptyState from "./EmptyState";

const CONTINENT_ICONS = {
  Americas: "🌎",
  Europe: "🌍",
  Asia: "🌏",
  Africa: "🌍",
  Oceania: "🌏",
  Antarctica: "❄️",
};

export default function ContinentsCard({ continents = [] }) {
  const total = useMemo(
    () => continents.reduce((sum, item) => sum + item.value, 0),
    [continents],
  );

  // if (!continents || continents.length === 0) return null;

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "1.0s" }}
    >
      <div className="flex items-center gap-2 mb-3 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-slate-800/50 border border-cyan-500/30 flex items-center justify-center">
          <span className="text-base">🌍</span>
        </div>
        <h3 className="text-xs font-bold text-cyan-100 uppercase tracking-wider">
          Continents
        </h3>
      </div>

      <div className="space-y-2.5 flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1">
        {continents.length === 0 ? (
          <EmptyState message="No continent data" icon="🌍" />
        ) : (
          continents.map((continent, idx) => {
            const percent = total
              ? Math.round((continent.value / total) * 100)
              : 0;
            const icon = CONTINENT_ICONS[continent.name] || "🌐";

            return (
              <div
                key={idx}
                className="bg-slate-900/30 rounded-lg p-2 border border-slate-800 hover:border-cyan-500/30 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-base opacity-75 grayscale group-hover:grayscale-0 transition-all">
                      {icon}
                    </span>
                    <span className="text-xs text-slate-200 font-medium">
                      {continent.name}
                    </span>
                  </div>
                  <div className="text-[10px] font-bold text-cyan-400">
                    {continent.value.toLocaleString()}
                  </div>
                </div>

                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-teal-500 to-cyan-500 rounded-full group-hover:brightness-125 transition-all"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
