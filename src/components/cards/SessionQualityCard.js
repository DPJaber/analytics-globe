"use client";
import EmptyState from "./EmptyState";

export default function SessionQualityCard({ metrics = {} }) {
  const { engagementRate = 0, bounceRate = 0, avgDuration = 0 } = metrics;

  const formatDuration = (seconds) => {
    // if (!metrics || Object.keys(metrics).length === 0) return null;
    if (seconds < 60) return `${Math.round(seconds)}s`;
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    return `${m}m ${s}s`;
  };

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.95s" }}
    >
      <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="absolute inset-0 bg-cyan-400/20 blur-md rounded-lg" />
            <div className="relative flex items-center justify-center w-7 h-7 rounded-lg border-2 border-cyan-400/60 bg-slate-900/50">
              <span className="text-sm">💎</span>
            </div>
          </div>
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-cyan-300">
            Session Quality
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 flex-1 min-h-0">
        {engagementRate === 0 && bounceRate === 0 && avgDuration === 0 ? (
          <div className="col-span-2 h-full flex items-center justify-center">
            <EmptyState message="No session quality data" icon="💎" />
          </div>
        ) : (
          <>
            <div className="p-2 rounded-lg bg-slate-800/40 border border-slate-700/50 flex flex-col items-center justify-center text-center hover:border-cyan-400/40 transition-colors">
              <div className="text-[10px] text-slate-400 uppercase tracking-wide mb-1">
                Duration
              </div>
              <div className="text-lg font-bold text-cyan-300 drop-shadow-md">
                {formatDuration(avgDuration)}
              </div>
            </div>

            <div className="p-2 rounded-lg bg-slate-800/40 border border-slate-700/50 flex flex-col items-center justify-center text-center hover:border-cyan-400/40 transition-colors">
              <div className="text-[10px] text-slate-400 uppercase tracking-wide mb-1">
                Engaged
              </div>
              <div className="text-lg font-bold text-green-400 drop-shadow-md">
                {engagementRate}%
              </div>
            </div>

            <div className="col-span-2 p-2 rounded-lg bg-slate-800/40 border border-slate-700/50 flex items-center justify-between px-4 hover:border-red-400/40 transition-colors">
              <div className="text-[10px] text-slate-400 uppercase tracking-wide">
                Bounce Rate
              </div>
              <div className="text-lg font-bold text-red-400 drop-shadow-md">
                {bounceRate}%
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
