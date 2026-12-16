// src/components/cards/ScreenResolutionsCard.js
"use client";

import { useMemo } from "react";
import EmptyState from "./EmptyState";

export default function ScreenResolutionsCard({ resolutions = [] }) {
  const total = useMemo(
    () => resolutions.reduce((sum, item) => sum + item.value, 0),
    [resolutions],
  );

  // if (!resolutions || resolutions.length === 0) return null;

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.8s" }}
    >
      <div className="flex items-center gap-2 mb-3 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-slate-800/50 border border-cyan-500/30 flex items-center justify-center">
          <span className="text-base">🖥️</span>
        </div>
        <h3 className="text-xs font-bold text-cyan-100 uppercase tracking-wider">
          Resolutions
        </h3>
      </div>

      <div className="flex flex-wrap gap-2 flex-1 min-h-0 overflow-y-auto custom-scrollbar content-start">
        {resolutions.length === 0 ? (
          <EmptyState message="No resolution data" icon="🖥️" />
        ) : (
          resolutions.slice(0, 8).map((res, idx) => {
            const percent = total ? Math.round((res.value / total) * 100) : 0;
            // Determine logical size to visualize resolution roughly
            const [w, h] = res.name.split("x").map(Number);
            const aspectRatio = w && h ? w / h : 1.77;

            return (
              <div
                key={idx}
                className="flex-1 min-w-[45%] bg-slate-900/40 border border-slate-700/50 rounded-lg p-2 hover:border-cyan-500/40 transition-colors group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono text-slate-300">
                    {res.name}
                  </span>
                  <span className="text-[9px] font-bold text-cyan-400">
                    {percent}%
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="h-1 flex-1 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-cyan-600 rounded-full group-hover:bg-cyan-400 transition-colors"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  {/* Mini orientation icon */}
                  <div
                    className="w-3 h-2 rounded-[1px] border border-slate-600"
                    style={{ aspectRatio: aspectRatio }}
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
