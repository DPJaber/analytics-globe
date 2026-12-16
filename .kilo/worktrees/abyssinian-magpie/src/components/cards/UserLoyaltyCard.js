"use client";

import { useMemo } from "react";
import EmptyState from "./EmptyState";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function UserLoyaltyCard({
  newVsReturning = { new: 0, returning: 0 },
}) {
  const total = (newVsReturning.new || 0) + (newVsReturning.returning || 0);

  const newPct =
    total > 0 ? ((newVsReturning.new / total) * 100).toFixed(1) : 0;
  const retPct =
    total > 0 ? ((newVsReturning.returning / total) * 100).toFixed(1) : 0;

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    }
    return num.toLocaleString();
  };

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.2s" }}
    >
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="absolute inset-0 bg-cyan-400/20 blur-md rounded-lg" />
            <div className="relative flex items-center justify-center w-8 h-8 rounded-lg border-2 border-cyan-400/60 bg-slate-900/50">
              <span className="text-base">❤️</span>
            </div>
          </div>
          <div>
            <h3 className="text-xs font-bold text-cyan-100 uppercase tracking-wider">
              User Loyalty
            </h3>
            <p className="text-[10px] text-slate-400 font-medium">
              New vs Returning
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col flex-1 min-h-0 justify-center gap-4">
        {total === 0 ? (
          <EmptyState message="No loyalty data" icon="❤️" />
        ) : (
          <>
            <div className="flex items-center justify-center gap-6">
              {/* Enhanced Visual Representation */}
              <div className="relative w-28 h-28 flex-shrink-0 group">
                {/* Outer Glow */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 blur-xl opacity-50 group-hover:opacity-100 transition-opacity duration-500" />

                {/* Conic Gradient Chart */}
                <div
                  className="absolute inset-0 rounded-full transition-all duration-1000"
                  style={{
                    background: `conic-gradient(#06b6d4 ${newPct}%, #3b82f6 ${newPct}% 100%)`,
                    boxShadow: "0 0 20px rgba(6, 182, 212, 0.1)",
                  }}
                />

                {/* Inner Circle (Hollow) */}
                <div className="absolute inset-2 bg-slate-900 rounded-full flex flex-col items-center justify-center z-10 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider mb-0.5">
                    Retention
                  </span>
                  <div className="flex items-baseline gap-0.5">
                    <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
                      {Math.round(retPct)}
                    </span>
                    <span className="text-xs text-slate-500">%</span>
                  </div>
                </div>
              </div>

              {/* Stats Column */}
              <div className="flex flex-col gap-3 min-w-[100px]">
                {/* New Users Stat */}
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.5)]" />
                    <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wide">
                      New
                    </span>
                  </div>
                  <TooltipProvider delayDuration={0}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-baseline gap-1.5 cursor-help group/stat">
                          <span className="text-xl font-bold text-slate-100 group-hover/stat:text-cyan-300 transition-colors">
                            {formatNumber(newVsReturning.new || 0)}
                          </span>
                          <span className="text-[10px] text-slate-500 font-medium">
                            {newPct}%
                          </span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent
                        side="right"
                        className="bg-slate-900 border-cyan-500/30"
                      >
                        <div className="text-xs">
                          <span className="text-slate-400">Total New: </span>
                          <span className="text-cyan-300 font-mono font-bold">
                            {(newVsReturning.new || 0).toLocaleString()}
                          </span>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>

                <div className="h-px bg-slate-800/50 w-full" />

                {/* Returning Users Stat */}
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                    <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wide">
                      Returning
                    </span>
                  </div>
                  <TooltipProvider delayDuration={0}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-baseline gap-1.5 cursor-help group/stat">
                          <span className="text-xl font-bold text-slate-100 group-hover/stat:text-blue-300 transition-colors">
                            {formatNumber(newVsReturning.returning || 0)}
                          </span>
                          <span className="text-[10px] text-slate-500 font-medium">
                            {retPct}%
                          </span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent
                        side="right"
                        className="bg-slate-900 border-blue-500/30"
                      >
                        <div className="text-xs">
                          <span className="text-slate-400">
                            Total Returning:{" "}
                          </span>
                          <span className="text-blue-300 font-mono font-bold">
                            {(newVsReturning.returning || 0).toLocaleString()}
                          </span>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </div>
            </div>

            {/* Context/Insight Text */}
            <div className="w-full mt-2 text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/50 border border-slate-700/50">
                <span className="text-[10px] text-slate-400">
                  Total Users:{" "}
                  <span className="text-slate-200 font-medium ml-0.5">
                    {formatNumber(total)}
                  </span>
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
