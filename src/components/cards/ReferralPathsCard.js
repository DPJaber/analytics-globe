"use client";

import { useMemo, useState } from "react";
import EmptyState from "./EmptyState";

export default function ReferralPathsCard({ referralPaths = [] }) {
  const [expandedIndex, setExpandedIndex] = useState(null);

  const totalSessions = useMemo(
    () => referralPaths.reduce((sum, r) => sum + r.sessions, 0),
    [referralPaths],
  );

  // if (referralPaths.length === 0) return null;

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.6s" }}
    >
      <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="absolute inset-0 bg-orange-400/20 blur-md rounded-lg" />
            <div className="relative flex items-center justify-center w-7 h-7 rounded-lg border-2 border-orange-400/60 bg-slate-900/50">
              <span className="text-sm">🔗</span>
            </div>
          </div>
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-orange-300">
            Referral Paths
          </div>
        </div>
        <div className="px-2 py-0.5 rounded border border-orange-400/50 bg-orange-500/10 neon-glow">
          <span className="text-[9px] sm:text-[10px] font-bold text-orange-300">
            {totalSessions.toLocaleString()}
          </span>
        </div>
      </div>

      <div className="space-y-2 flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
        {referralPaths.length === 0 ? (
          <EmptyState message="No referral path data" icon="🔗" />
        ) : (
          referralPaths.map((path, index) => {
            const percentage =
              totalSessions > 0
                ? ((path.sessions / totalSessions) * 100).toFixed(1)
                : 0;
            const isExpanded = expandedIndex === index;

            return (
              <div
                key={index}
                className="group cursor-pointer"
                onClick={() => setExpandedIndex(isExpanded ? null : index)}
              >
                <div className="relative p-2 rounded-lg border border-slate-700/50 hover:border-orange-400/60 transition-all duration-300 bg-slate-900/30 hover:bg-slate-800/40">
                  <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-orange-400/40 rounded-tl-lg group-hover:border-orange-400/80 transition-colors" />
                  <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-orange-400/40 rounded-br-lg group-hover:border-orange-400/80 transition-colors" />

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-[10px] sm:text-xs text-slate-100 font-semibold truncate">
                          {path.path}
                        </span>
                        <div className="w-full h-1 mt-1 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-orange-400 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[10px] sm:text-xs font-bold text-orange-300">
                        {path.sessions.toLocaleString()}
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
  );
}
