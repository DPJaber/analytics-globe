// src/components/cards/DeviceBrandsCard.js
"use client";

import { useMemo } from "react";
import EmptyState from "./EmptyState";

export default function DeviceBrandsCard({ brands = [] }) {
  const total = useMemo(
    () => brands.reduce((sum, item) => sum + item.value, 0),
    [brands],
  );

  // if (!brands || brands.length === 0) return null;

  const topBrands = brands.slice(0, 6);

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.3s" }}
    >
      <div className="flex items-center gap-2 mb-4 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-slate-800/50 border border-cyan-500/30 flex items-center justify-center">
          <span className="text-base">🏷️</span>
        </div>
        <h3 className="text-xs font-bold text-cyan-100 uppercase tracking-wider">
          Top Brands
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-2 flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1">
        {brands.length === 0 ? (
          <div className="col-span-2 h-full">
            <EmptyState message="No device brand data" icon="🏷️" />
          </div>
        ) : (
          topBrands.map((brand, idx) => {
            const percent = total ? Math.round((brand.value / total) * 100) : 0;
            return (
              <div
                key={brand.name || idx}
                className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-2.5 flex flex-col justify-between hover:border-cyan-500/50 hover:bg-slate-800/50 transition-colors group"
              >
                <div
                  className="text-[10px] text-slate-400 font-medium truncate mb-1"
                  title={brand.name}
                >
                  {brand.name === "(not set)" ? "Unknown" : brand.name}
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-bold text-slate-200 font-mono">
                    {percent}
                    <span className="text-[10px] text-slate-500">%</span>
                  </span>
                  <span className="text-[9px] text-cyan-500/70 opacity-0 group-hover:opacity-100 transition-opacity">
                    {brand.value.toLocaleString()}
                  </span>
                </div>

                <div className="mt-1.5 h-1 w-full bg-slate-700/50 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full opacity-60 group-hover:opacity-100 transition-all"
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
