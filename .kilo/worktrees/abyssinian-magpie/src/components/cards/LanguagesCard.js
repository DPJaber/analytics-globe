// src/components/cards/LanguagesCard.js
"use client";

import { useMemo } from "react";
import EmptyState from "./EmptyState";

export default function LanguagesCard({ languages = [] }) {
  const totalVisits = useMemo(
    () => languages.reduce((sum, item) => sum + item.value, 0),
    [languages],
  );

  const getLanguageName = (code) => {
    try {
      const displayNames = new Intl.DisplayNames(["en"], { type: "language" });
      return displayNames.of(code) || code;
    } catch {
      return code;
    }
  };

  // if (!languages || languages.length === 0) return null;

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.1s" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-slate-800/50 border border-cyan-500/30 flex items-center justify-center">
            <span className="text-base">🗣️</span>
          </div>
          <h3 className="text-xs font-bold text-cyan-100 uppercase tracking-wider">
            Languages
          </h3>
        </div>
        <div className="text-[10px] font-mono text-cyan-400/70">
          {languages.length} detected
        </div>
      </div>

      {/* List */}
      <div className="space-y-2 flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1">
        {languages.length === 0 ? (
          <EmptyState message="No language data" icon="🗣️" />
        ) : (
          languages.slice(0, 8).map((lang, idx) => {
            const percent = totalVisits
              ? Math.round((lang.value / totalVisits) * 100)
              : 0;

            return (
              <div key={lang.name || idx} className="group relative">
                <div className="flex items-center justify-between text-xs mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-cyan-500/70 text-[10px] uppercase w-8">
                      {lang.name}
                    </span>
                    <span className="text-slate-200 font-medium">
                      {getLanguageName(lang.name)}
                    </span>
                  </div>
                  <span className="text-cyan-300 font-bold">{percent}%</span>
                </div>

                {/* Progress bar */}
                <div className="h-1.5 w-full bg-slate-800/80 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full group-hover:from-cyan-400 group-hover:to-blue-400 transition-all duration-500"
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
