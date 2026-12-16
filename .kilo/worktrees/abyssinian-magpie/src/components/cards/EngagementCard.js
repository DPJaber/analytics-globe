// src/components/cards/EngagementCard.js
"use client";

import EmptyState from "./EmptyState";

export default function EngagementCard({ metrics = {} }) {
  const { engagementRate = 0, bounceRate = 0, avgDuration = 0 } = metrics;

  // Format duration
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  const isNoData =
    !metrics || (engagementRate === 0 && bounceRate === 0 && avgDuration === 0);

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.9s" }}
    >
      <div className="flex items-center gap-2 mb-4 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-slate-800/50 border border-cyan-500/30 flex items-center justify-center">
          <span className="text-base">📈</span>
        </div>
        <h3 className="text-xs font-bold text-cyan-100 uppercase tracking-wider">
          Engagement
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-3 flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1">
        {isNoData ? (
          <EmptyState message="No engagement data" icon="📈" />
        ) : (
          <>
            {/* Engagement Rate */}
            <div className="relative p-3 rounded-xl bg-slate-800/20 border border-green-500/20 overflow-hidden group">
              <div className="absolute inset-x-0 bottom-0 h-1 bg-green-900/30">
                <div
                  className="h-full bg-green-500/50 group-hover:bg-green-400 transition-colors duration-500 text-green-400"
                  style={{ width: `${engagementRate}%` }}
                />
              </div>

              <div className="flex justify-between items-end relative z-10">
                <div>
                  <div className="text-[9px] text-slate-400 uppercase tracking-wider mb-0.5">
                    Engaged Sessions
                  </div>
                  <div className="text-lg font-bold text-green-400">
                    {engagementRate}%
                  </div>
                </div>
                <div className="text-2xl opacity-20 text-green-500">⚡</div>
              </div>
            </div>

            {/* Bounce Rate (Inverted color logic often requested, but keeping consistent style) */}
            <div className="relative p-3 rounded-xl bg-slate-800/20 border border-orange-500/20 overflow-hidden group">
              <div className="absolute inset-x-0 bottom-0 h-1 bg-orange-900/30">
                <div
                  className="h-full bg-orange-500/50 group-hover:bg-orange-400 transition-colors duration-500"
                  style={{ width: `${bounceRate}%` }}
                />
              </div>

              <div className="flex justify-between items-end relative z-10">
                <div>
                  <div className="text-[9px] text-slate-400 uppercase tracking-wider mb-0.5">
                    Bounce Rate
                  </div>
                  <div className="text-lg font-bold text-orange-400">
                    {bounceRate}%
                  </div>
                </div>
                <div className="text-2xl opacity-20 text-orange-500">🚪</div>
              </div>
            </div>

            {/* Avg Duration */}
            <div className="relative p-3 rounded-xl bg-slate-800/20 border border-blue-500/20 overflow-hidden group">
              <div className="flex justify-between items-end relative z-10">
                <div>
                  <div className="text-[9px] text-slate-400 uppercase tracking-wider mb-0.5">
                    Avg Time
                  </div>
                  <div className="text-lg font-bold text-blue-400">
                    {formatDuration(avgDuration)}
                  </div>
                </div>
                <div className="text-2xl opacity-20 text-blue-500">⏱️</div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
