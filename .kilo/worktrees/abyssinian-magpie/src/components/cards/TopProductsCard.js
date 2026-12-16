"use client";

import { useMemo, useState } from "react";
import EmptyState from "./EmptyState";

export default function TopProductsCard({ topProducts = [] }) {
  const [expandedIndex, setExpandedIndex] = useState(null);

  const totalViews = useMemo(
    () => topProducts.reduce((sum, p) => sum + p.views, 0),
    [topProducts],
  );

  // if (topProducts.length === 0) return null;

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.85s" }}
    >
      <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="absolute inset-0 bg-yellow-500/20 blur-md rounded-lg" />
            <div className="relative flex items-center justify-center w-7 h-7 rounded-lg border-2 border-yellow-500/60 bg-slate-900/50">
              <span className="text-sm">🛍️</span>
            </div>
          </div>
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-yellow-500">
            Top Products
          </div>
        </div>
        <div className="px-2 py-0.5 rounded border border-yellow-500/50 bg-yellow-600/10 neon-glow">
          <span className="text-[9px] sm:text-[10px] font-bold text-yellow-500">
            {totalViews.toLocaleString()}
          </span>
        </div>
      </div>

      <div className="space-y-2 flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
        <div className="space-y-2 flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
          {topProducts.length === 0 ? (
            <EmptyState message="No product data" icon="🛍️" />
          ) : (
            topProducts.map((product, index) => {
              const percentage =
                totalViews > 0
                  ? ((product.views / totalViews) * 100).toFixed(1)
                  : 0;
              const isExpanded = expandedIndex === index;

              return (
                <div
                  key={index}
                  className="group cursor-pointer"
                  onClick={() => setExpandedIndex(isExpanded ? null : index)}
                >
                  <div className="relative p-2 rounded-lg border border-slate-700/50 hover:border-yellow-500/60 transition-all duration-300 bg-slate-900/30 hover:bg-slate-800/40">
                    <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-yellow-500/40 rounded-tl-lg group-hover:border-yellow-500/80 transition-colors" />
                    <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-yellow-500/40 rounded-br-lg group-hover:border-yellow-500/80 transition-colors" />

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="flex flex-col flex-1 min-w-0">
                          <span className="text-[10px] sm:text-xs text-slate-100 font-semibold truncate">
                            {product.productName}
                          </span>
                          <div className="w-full h-1 mt-1 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-yellow-500 rounded-full"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-[10px] sm:text-xs font-bold text-yellow-500">
                          {product.views.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
